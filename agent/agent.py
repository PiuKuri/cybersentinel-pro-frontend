"""
CyberSentinel Pro - Device Agent
=================================
Run this script on any device you want to monitor.
It will connect to the admin panel and send real-time threat alerts.

Usage:
    python agent.py --server https://your-backend.onrender.com --name "My Laptop"

Requirements:
    pip install requests psutil scapy python-socketio
"""

import sys
import time
import uuid
import socket
import platform
import threading
import argparse
import hashlib
import requests
import psutil
import socketio
from datetime import datetime

# ── Config ───────────────────────────────────
DEFAULT_SERVER = "http://localhost:5000"
CHECK_INTERVAL = 5   # seconds between checks
REPORT_URL     = ""  # set from args

# ── Device Identity ──────────────────────────
def get_device_id():
    """Generate a unique stable device ID."""
    mac = ':'.join(['{:02x}'.format((uuid.getnode() >> i) & 0xff)
                    for i in range(0, 48, 8)][::-1])
    return hashlib.md5(mac.encode()).hexdigest()

def get_device_info():
    return {
        "device_id":   get_device_id(),
        "device_name": socket.gethostname(),
        "ip_address":  socket.gethostbyname(socket.gethostname()),
        "os_info":     f"{platform.system()} {platform.release()} {platform.machine()}",
    }

# ── Threat Detection ─────────────────────────
BLACKLISTED_IPS = [
    "185.220.101.", "45.33.32.", "198.51.100.",
    "203.0.113.", "192.0.2.", "198.18.",
]

SUSPICIOUS_PORTS = {
    22: "SSH Brute Force Attempt",
    23: "Telnet (Unencrypted)",
    3389: "RDP Attack Attempt",
    1433: "SQL Server Attack",
    4444: "Metasploit Default Port",
    6666: "Backdoor/Trojan Port",
    31337: "Elite Hacker Port",
    12345: "NetBus Trojan",
}

MALWARE_PROCESSES = [
    "cryptominer", "miner", "xmrig", "wannacry", "petya",
    "ransomware", "keylogger", "backdoor", "rootkit",
]

PHISHING_DOMAINS = [
    "paypa1.com", "g00gle.com", "micros0ft.com",
    "arnazon.com", "faceb00k.com",
]


def check_suspicious_connections():
    """Check for suspicious network connections."""
    threats = []
    try:
        connections = psutil.net_connections(kind="inet")
        for conn in connections:
            if conn.status != "ESTABLISHED":
                continue
            raddr = conn.raddr
            if not raddr:
                continue

            ip   = raddr.ip
            port = raddr.port

            # Check blacklisted IPs
            for bad_ip in BLACKLISTED_IPS:
                if ip.startswith(bad_ip):
                    threats.append({
                        "threat_type": "Blacklisted IP Connection",
                        "severity":    "Critical",
                        "description": f"Active connection to known malicious IP: {ip}:{port}",
                        "action":      "Immediately block this IP and terminate the connection.",
                        "source_ip":   get_device_info()["ip_address"],
                        "dest_ip":     ip,
                        "protocol":    "TCP",
                    })

            # Check suspicious ports
            if port in SUSPICIOUS_PORTS:
                threats.append({
                    "threat_type": SUSPICIOUS_PORTS[port],
                    "severity":    "High",
                    "description": f"Connection on suspicious port {port} to {ip}",
                    "action":      f"Investigate connection on port {port}. Block if unauthorized.",
                    "source_ip":   get_device_info()["ip_address"],
                    "dest_ip":     ip,
                    "protocol":    "TCP",
                })
    except Exception as e:
        pass
    return threats


def check_malware_processes():
    """Check for malware-like processes."""
    threats = []
    try:
        for proc in psutil.process_iter(['pid', 'name', 'cpu_percent', 'memory_percent']):
            try:
                name = proc.info['name'].lower()
                cpu  = proc.info['cpu_percent'] or 0
                mem  = proc.info['memory_percent'] or 0

                # Check known malware names
                for malware in MALWARE_PROCESSES:
                    if malware in name:
                        threats.append({
                            "threat_type": "Malware Process Detected",
                            "severity":    "Critical",
                            "description": f"Suspicious process '{proc.info['name']}' (PID: {proc.info['pid']}) detected.",
                            "action":      "Immediately terminate this process and run a full system scan.",
                            "source_ip":   get_device_info()["ip_address"],
                            "dest_ip":     "localhost",
                            "protocol":    "Process",
                        })

                # Check crypto mining (high CPU)
                if cpu > 85 and mem > 20:
                    threats.append({
                        "threat_type": "Possible Cryptomining",
                        "severity":    "High",
                        "description": f"Process '{proc.info['name']}' using {cpu:.1f}% CPU — possible cryptominer.",
                        "action":      "Investigate high CPU usage. Terminate if unauthorized.",
                        "source_ip":   get_device_info()["ip_address"],
                        "dest_ip":     "localhost",
                        "protocol":    "Process",
                    })
            except (psutil.NoSuchProcess, psutil.AccessDenied):
                pass
    except Exception:
        pass
    return threats


def check_network_stats():
    """Check for unusual network traffic (possible DDoS or data exfil)."""
    threats = []
    try:
        stats1 = psutil.net_io_counters()
        time.sleep(1)
        stats2 = psutil.net_io_counters()

        bytes_sent = stats2.bytes_sent - stats1.bytes_sent
        bytes_recv = stats2.bytes_recv - stats1.bytes_recv

        # 10MB/s upload = suspicious
        if bytes_sent > 10_000_000:
            threats.append({
                "threat_type": "Data Exfiltration Attempt",
                "severity":    "Critical",
                "description": f"Unusually high upload traffic: {bytes_sent/1024/1024:.1f} MB/s",
                "action":      "Block outbound traffic and investigate immediately.",
                "source_ip":   get_device_info()["ip_address"],
                "dest_ip":     "unknown",
                "protocol":    "Network",
            })

        # 50MB/s download = possible DDoS
        if bytes_recv > 50_000_000:
            threats.append({
                "threat_type": "DDoS Attack Detected",
                "severity":    "Critical",
                "description": f"Unusually high download traffic: {bytes_recv/1024/1024:.1f} MB/s",
                "action":      "Enable DDoS protection and contact your ISP.",
                "source_ip":   "unknown",
                "dest_ip":     get_device_info()["ip_address"],
                "protocol":    "Network",
            })
    except Exception:
        pass
    return threats


def check_open_ports():
    """Check for unexpected open listening ports."""
    threats = []
    try:
        connections = psutil.net_connections(kind="inet")
        for conn in connections:
            if conn.status == "LISTEN" and conn.laddr.port in SUSPICIOUS_PORTS:
                threats.append({
                    "threat_type": "Suspicious Port Open",
                    "severity":    "High",
                    "description": f"Port {conn.laddr.port} is open and listening — {SUSPICIOUS_PORTS[conn.laddr.port]}",
                    "action":      f"Close port {conn.laddr.port} if not required. Check firewall rules.",
                    "source_ip":   get_device_info()["ip_address"],
                    "dest_ip":     "localhost",
                    "protocol":    "TCP",
                })
    except Exception:
        pass
    return threats


def run_all_checks():
    """Run all threat detection checks."""
    threats = []
    threats += check_suspicious_connections()
    threats += check_malware_processes()
    threats += check_network_stats()
    threats += check_open_ports()
    return threats


# ── Reporting ─────────────────────────────────
def report_threat(server_url, device_id, threat):
    try:
        threat["device_id"] = device_id
        r = requests.post(f"{server_url}/api/threats/report",
                          json=threat, timeout=10)
        return r.status_code == 200
    except Exception as e:
        print(f"[ERROR] Failed to report threat: {e}")
        return False

def register_device(server_url):
    info = get_device_info()
    try:
        r = requests.post(f"{server_url}/api/devices/register",
                          json=info, timeout=10)
        if r.status_code == 200:
            print(f"[✓] Device registered: {info['device_name']} ({info['ip_address']})")
            return info["device_id"]
    except Exception as e:
        print(f"[ERROR] Registration failed: {e}")
    return info["device_id"]

def mark_offline(server_url, device_id):
    try:
        requests.post(f"{server_url}/api/devices/{device_id}/offline", timeout=5)
    except:
        pass


# ── Main Loop ─────────────────────────────────
def main():
    parser = argparse.ArgumentParser(description="CyberSentinel Device Agent")
    parser.add_argument("--server", default=DEFAULT_SERVER, help="Admin server URL")
    parser.add_argument("--name",   default=socket.gethostname(), help="Device name")
    parser.add_argument("--interval", type=int, default=CHECK_INTERVAL, help="Check interval in seconds")
    args = parser.parse_args()

    server_url = args.server.rstrip("/")
    print(f"""
╔══════════════════════════════════════╗
║   CyberSentinel Pro - Device Agent   ║
╠══════════════════════════════════════╣
║ Server   : {server_url:<26} ║
║ Device   : {args.name:<26} ║
║ Interval : {args.interval}s{' '*24}║
╚══════════════════════════════════════╝
    """)

    device_id = register_device(server_url)
    print(f"[✓] Device ID: {device_id}")
    print(f"[✓] Monitoring started. Checking every {args.interval} seconds...\n")

    reported_threats = set()

    try:
        while True:
            print(f"[{datetime.now().strftime('%H:%M:%S')}] Running security checks...")
            threats = run_all_checks()

            if threats:
                for threat in threats:
                    # Deduplicate using threat type + dest IP
                    key = f"{threat['threat_type']}:{threat.get('dest_ip', '')}"
                    if key not in reported_threats:
                        success = report_threat(server_url, device_id, threat)
                        if success:
                            reported_threats.add(key)
                            print(f"  [!] {threat['severity'].upper()}: {threat['threat_type']} → Reported")
                        # Clear cache after 60 checks to allow re-detection
                        if len(reported_threats) > 100:
                            reported_threats.clear()
            else:
                print(f"  [✓] No threats detected.")

            time.sleep(args.interval)

    except KeyboardInterrupt:
        print("\n[!] Agent stopped. Marking device offline...")
        mark_offline(server_url, device_id)
        print("[✓] Done.")


if __name__ == "__main__":
    main()
