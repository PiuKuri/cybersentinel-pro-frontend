# CyberSentinel Pro – Admin Panel + Device Agent

## Project Structure
```
cybersentinel-pro/
├── backend/          ← Flask API (deploy on Render)
│   ├── app.py
│   ├── database.py
│   └── requirements.txt
├── agent/            ← Run on user devices
│   ├── agent.py
│   └── requirements.txt
├── src/              ← React Admin Panel
└── package.json
```

---

## STEP 1 — Run Backend Locally

```bash
cd backend
pip install -r requirements.txt
python app.py
```

Backend runs at: http://localhost:5000

---

## STEP 2 — Run Frontend Locally

```bash
npm install
npm start
```

Frontend runs at: http://localhost:3000

---

## STEP 3 — Register as Admin

1. Go to http://localhost:3000
2. Click "Register here"
3. Fill in details
4. Admin Secret Key default: **admin123**
   (Change via ADMIN_SECRET env variable)
5. Login with your credentials

---

## STEP 4 — Run Agent on User Device

```bash
cd agent
pip install -r requirements.txt
python agent.py --server http://localhost:5000 --name "My Laptop"
```

The agent will:
- Register the device with the admin panel
- Scan for threats every 5 seconds
- Report threats in real-time to admin dashboard

---

## Environment Variables (backend)

| Variable | Description | Default |
|---|---|---|
| DATABASE_URL | PostgreSQL URL | SQLite |
| SECRET_KEY | JWT secret | random |
| ADMIN_SECRET | Admin registration key | admin123 |
| FRONTEND_URL | Your Vercel URL | localhost:3000 |

---

## Threats Detected by Agent

- Blacklisted IP connections
- Suspicious port activity (SSH, RDP, Metasploit)
- Malware process names
- Cryptomining (high CPU usage)
- Data exfiltration (high upload traffic)
- DDoS attacks (high download traffic)
- Unauthorized open ports
