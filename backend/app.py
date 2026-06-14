from flask import Flask, jsonify, request
from flask_cors import CORS
from flask_socketio import SocketIO, emit, join_room
from database import db, Admin, Device, Threat, AuditLog
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime
import os
import jwt
import functools
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)

DATABASE_URL = os.environ.get("DATABASE_URL", "sqlite:///cybersentinel.db")
if DATABASE_URL.startswith("postgres://"):
    DATABASE_URL = DATABASE_URL.replace("postgres://", "postgresql://", 1)

app.config["SQLALCHEMY_DATABASE_URI"]        = DATABASE_URL
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
app.config["SECRET_KEY"] = os.environ.get("SECRET_KEY", "cybersentinel-secret-2024")

FRONTEND_URL = os.environ.get("FRONTEND_URL", "http://localhost:3000")
CORS(app, origins=[FRONTEND_URL, "http://localhost:3000"], supports_credentials=True)
socketio = SocketIO(app, cors_allowed_origins="*", async_mode="threading")

db.init_app(app)

# ── JWT helpers ──────────────────────────────
def create_token(admin_id):
    return jwt.encode({"admin_id": admin_id}, app.config["SECRET_KEY"], algorithm="HS256")

def verify_token(token):
    try:
        return jwt.decode(token, app.config["SECRET_KEY"], algorithms=["HS256"])
    except:
        return None

def require_auth(f):
    @functools.wraps(f)
    def decorated(*args, **kwargs):
        token = request.headers.get("Authorization", "").replace("Bearer ", "")
        if not token or not verify_token(token):
            return jsonify({"error": "Unauthorized"}), 401
        return f(*args, **kwargs)
    return decorated

def log_action(action, performed_by, details=""):
    entry = AuditLog(action=action, performed_by=performed_by, details=details)
    db.session.add(entry)
    db.session.commit()

# ── Admin Auth ───────────────────────────────

@app.route("/api/admin/register", methods=["POST"])
def admin_register():
    data     = request.get_json()
    username = data.get("username", "").strip()
    email    = data.get("email", "").strip().lower()
    password = data.get("password", "")
    secret   = data.get("admin_secret", "")

    ADMIN_SECRET = os.environ.get("ADMIN_SECRET", "admin123")
    if secret != ADMIN_SECRET:
        return jsonify({"error": "Invalid admin secret key."}), 403
    if not username or not email or not password:
        return jsonify({"error": "All fields required."}), 400
    if Admin.query.filter_by(email=email).first():
        return jsonify({"error": "Email already registered."}), 409
    if Admin.query.filter_by(username=username).first():
        return jsonify({"error": "Username already taken."}), 409

    admin = Admin(username=username, email=email, password=generate_password_hash(password))
    db.session.add(admin)
    db.session.commit()
    log_action("ADMIN_REGISTER", username, f"New admin registered: {email}")
    return jsonify({"message": "Admin account created!"}), 200

@app.route("/api/admin/login", methods=["POST"])
def admin_login():
    data     = request.get_json()
    email    = data.get("email", "").strip().lower()
    password = data.get("password", "")
    admin    = Admin.query.filter_by(email=email).first()
    if not admin or not check_password_hash(admin.password, password):
        return jsonify({"error": "Invalid credentials."}), 401
    token = create_token(admin.id)
    log_action("ADMIN_LOGIN", admin.username, f"Login from IP: {request.remote_addr}")
    return jsonify({"token": token, "admin": admin.to_dict()}), 200

# ── Devices ──────────────────────────────────

@app.route("/api/devices", methods=["GET"])
@require_auth
def get_devices():
    devices = Device.query.order_by(Device.last_seen.desc()).all()
    return jsonify([d.to_dict() for d in devices])

@app.route("/api/devices/register", methods=["POST"])
def register_device():
    data        = request.get_json()
    device_id   = data.get("device_id")
    device_name = data.get("device_name", "Unknown Device")
    ip_address  = data.get("ip_address", request.remote_addr)
    os_info     = data.get("os_info", "Unknown OS")

    device = Device.query.filter_by(device_id=device_id).first()
    if device:
        device.is_online   = True
        device.last_seen   = datetime.utcnow()
        device.ip_address  = ip_address
    else:
        device = Device(device_id=device_id, device_name=device_name,
                        ip_address=ip_address, os_info=os_info, is_online=True)
        db.session.add(device)
    db.session.commit()
    socketio.emit("device_update", device.to_dict(), room="admin")
    return jsonify({"message": "Device registered", "device": device.to_dict()}), 200

@app.route("/api/devices/<device_id>/offline", methods=["POST"])
def device_offline(device_id):
    device = Device.query.filter_by(device_id=device_id).first()
    if device:
        device.is_online = False
        device.last_seen = datetime.utcnow()
        db.session.commit()
        socketio.emit("device_update", device.to_dict(), room="admin")
    return jsonify({"message": "Device marked offline"}), 200

# ── Threats ──────────────────────────────────

@app.route("/api/threats", methods=["GET"])
@require_auth
def get_threats():
    device_id = request.args.get("device_id")
    severity  = request.args.get("severity")
    limit     = int(request.args.get("limit", 100))
    query     = Threat.query
    if device_id:
        query = query.filter_by(device_id=device_id)
    if severity:
        query = query.filter_by(severity=severity)
    threats = query.order_by(Threat.detected_at.desc()).limit(limit).all()
    return jsonify([t.to_dict() for t in threats])

@app.route("/api/threats/report", methods=["POST"])
def report_threat():
    data = request.get_json()
    threat = Threat(
        device_id   = data.get("device_id"),
        threat_type = data.get("threat_type"),
        severity    = data.get("severity"),
        description = data.get("description"),
        action      = data.get("action"),
        source_ip   = data.get("source_ip"),
        dest_ip     = data.get("dest_ip"),
        protocol    = data.get("protocol"),
        raw_data    = data.get("raw_data"),
    )
    db.session.add(threat)
    db.session.commit()
    # Emit real-time to admin dashboard
    socketio.emit("new_threat", threat.to_dict(), room="admin")
    return jsonify({"message": "Threat reported", "id": threat.id}), 200

@app.route("/api/threats/<int:threat_id>/resolve", methods=["POST"])
@require_auth
def resolve_threat(threat_id):
    threat = Threat.query.get(threat_id)
    if not threat:
        return jsonify({"error": "Threat not found"}), 404
    threat.is_resolved = True
    db.session.commit()
    socketio.emit("threat_resolved", {"id": threat_id}, room="admin")
    return jsonify({"message": "Threat resolved"}), 200

# ── Stats ─────────────────────────────────────

@app.route("/api/stats", methods=["GET"])
@require_auth
def get_stats():
    total_threats   = Threat.query.count()
    active_threats  = Threat.query.filter_by(is_resolved=False).count()
    critical        = Threat.query.filter_by(severity="Critical", is_resolved=False).count()
    high            = Threat.query.filter_by(severity="High",     is_resolved=False).count()
    medium          = Threat.query.filter_by(severity="Medium",   is_resolved=False).count()
    low             = Threat.query.filter_by(severity="Low",      is_resolved=False).count()
    online_devices  = Device.query.filter_by(is_online=True).count()
    total_devices   = Device.query.count()
    return jsonify({
        "total_threats": total_threats, "active_threats": active_threats,
        "critical": critical, "high": high, "medium": medium, "low": low,
        "online_devices": online_devices, "total_devices": total_devices,
    })

# ── Audit Logs ────────────────────────────────

@app.route("/api/audit", methods=["GET"])
@require_auth
def get_audit():
    logs = AuditLog.query.order_by(AuditLog.timestamp.desc()).limit(50).all()
    return jsonify([l.to_dict() for l in logs])

# ── Health ────────────────────────────────────

@app.route("/api/health")
def health():
    return jsonify({"status": "CyberSentinel Pro running ✅"})

# ── WebSocket ─────────────────────────────────

@socketio.on("join_admin")
def on_join_admin(data):
    token = data.get("token")
    if verify_token(token):
        join_room("admin")
        emit("joined", {"message": "Joined admin room"})

@socketio.on("agent_connect")
def on_agent_connect(data):
    device_id = data.get("device_id")
    emit("agent_acknowledged", {"device_id": device_id})
    socketio.emit("device_connected", {"device_id": device_id}, room="admin")

# ── Init ──────────────────────────────────────

with app.app_context():
    db.create_all()
    print("[DB] Tables ready.")

if __name__ == "__main__":
    print("=" * 50)
    print("  CyberSentinel Pro Backend")
    print("  http://localhost:5000")
    print("=" * 50)
    socketio.run(app, debug=True, port=5000)
