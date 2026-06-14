from flask_sqlalchemy import SQLAlchemy
from datetime import datetime

db = SQLAlchemy()

class Admin(db.Model):
    __tablename__ = "admins"
    id         = db.Column(db.Integer, primary_key=True)
    username   = db.Column(db.String(50), unique=True, nullable=False)
    email      = db.Column(db.String(120), unique=True, nullable=False)
    password   = db.Column(db.String(256), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {"id": self.id, "username": self.username, "email": self.email}

class Device(db.Model):
    __tablename__ = "devices"
    id           = db.Column(db.Integer, primary_key=True)
    device_id    = db.Column(db.String(64), unique=True, nullable=False)
    device_name  = db.Column(db.String(100))
    ip_address   = db.Column(db.String(50))
    os_info      = db.Column(db.String(200))
    is_online    = db.Column(db.Boolean, default=False)
    last_seen    = db.Column(db.DateTime, default=datetime.utcnow)
    registered_at= db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "device_id": self.device_id,
            "device_name": self.device_name,
            "ip_address": self.ip_address,
            "os_info": self.os_info,
            "is_online": self.is_online,
            "last_seen": self.last_seen.isoformat() if self.last_seen else None,
        }

class Threat(db.Model):
    __tablename__ = "threats"
    id           = db.Column(db.Integer, primary_key=True)
    device_id    = db.Column(db.String(64), db.ForeignKey("devices.device_id"))
    threat_type  = db.Column(db.String(100), nullable=False)
    severity     = db.Column(db.String(20), nullable=False)  # Low/Medium/High/Critical
    description  = db.Column(db.Text)
    action       = db.Column(db.Text)
    source_ip    = db.Column(db.String(50))
    dest_ip      = db.Column(db.String(50))
    protocol     = db.Column(db.String(20))
    raw_data     = db.Column(db.Text)
    detected_at  = db.Column(db.DateTime, default=datetime.utcnow)
    is_resolved  = db.Column(db.Boolean, default=False)

    def to_dict(self):
        return {
            "id": self.id,
            "device_id": self.device_id,
            "threat_type": self.threat_type,
            "severity": self.severity,
            "description": self.description,
            "action": self.action,
            "source_ip": self.source_ip,
            "dest_ip": self.dest_ip,
            "protocol": self.protocol,
            "detected_at": self.detected_at.isoformat() if self.detected_at else None,
            "is_resolved": self.is_resolved,
        }

class AuditLog(db.Model):
    __tablename__ = "audit_logs"
    id         = db.Column(db.Integer, primary_key=True)
    action     = db.Column(db.String(200))
    performed_by = db.Column(db.String(100))
    details    = db.Column(db.Text)
    timestamp  = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "action": self.action,
            "performed_by": self.performed_by,
            "details": self.details,
            "timestamp": self.timestamp.isoformat(),
        }
