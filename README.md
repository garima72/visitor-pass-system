# Visitor Pass Management System (MERN)

A web application that replaces the paper visitor register of an office or institution.
Visitors can pre-register, hosts can approve them, security issues a QR-code pass and
scans the visitor in and out.

Built with **MongoDB, Express, React and Node.js**.

---

## Features

| # | Feature | How it works |
|---|---------|--------------|
| 1 | Authentication and authorization | JWT login, passwords hashed with bcrypt, role based access (admin, security, employee, visitor) |
| 2 | Visitor registration | Name, email, phone, company, ID and **photo upload** (multer) |
| 3 | Appointments / pre-registration | Visitor requests a visit, host approves or rejects. Hosts can also invite visitors |
| 4 | Pass issuance | Unique pass code, **QR code** and downloadable **PDF badge** (pdfkit) |
| 5 | Check-in / check-out | Security scans the QR with the **camera scanner** (or types the code). 1st scan = check-in, 2nd scan = check-out. Every scan is saved in CheckLogs |
| 6 | Notifications | **Email** (nodemailer) and **SMS** (Twilio) when a request is made, approved/rejected, a pass is issued and when the visitor arrives |
| 7 | Dashboard and reports | Stat cards, 7-day chart, status summary, search + filter, **CSV export** |

### What each role can do

| Role | Can do |
|------|--------|
| **Admin** | Everything: manage staff users, appointments, visitors, scanner, logs, reports |
| **Security / Front desk** | Register walk-in visitors, issue passes, scan QR for check-in/out, view logs and reports |
| **Employee / Host** | Invite visitors, approve or reject requests, see own visitors, logs and reports |
| **Visitor** | Create account, update profile and photo, pre-register a visit, view digital pass (QR) and PDF |

### Extra features (bonus)
- Analytics dashboard (7-day bar chart + status breakdown)
- Pass is valid only on the appointment date; a used pass cannot be used again
- Passes are automatically cancelled if an appointment is rejected or cancelled
- Duplicate-scan protection in the scanner
- Check-log CSV export

---

## Tech stack

- **Backend:** Node.js, Express, MongoDB (mongoose), JWT, bcryptjs, multer, qrcode, pdfkit, nodemailer, Twilio REST API
- **Frontend:** React 18 (Vite), React Router, axios, html5-qrcode

## Database collections

1. **Users** - login accounts (admin, security, employee, visitor)
2. **Visitors** - visitor details and photo
3. **Appointments** - visit requests with host, date, purpose and status
4. **Passes** - pass code, validity date and status (`active` -> `checked_in` -> `used` / `revoked`)
5. **CheckLogs** - every check-in and check-out scan

---

## Project structure

```
visitor-pass-system/
├── server/                  # Express + MongoDB backend
│   ├── config/db.js         # database connection
│   ├── models/              # 5 mongoose models
│   ├── middleware/          # auth (JWT + roles), photo upload
│   ├── routes/              # API routes
│   ├── utils/               # email/SMS, pass + QR + PDF, csv, helpers
│   ├── uploads/             # uploaded visitor photos
│   ├── seed.js              # demo data script
│   └── server.js
└── client/                  # React frontend
    └── src/
        ├── pages/           # Login, Dashboard, Appointments, Scanner ...
        ├── components/      # Navbar, ProtectedRoute, StatusBadge
        ├── AuthContext.jsx  # login state
        └── api.js           # axios setup
```

---

## Setup guide

### 1. Requirements
- [Node.js](https://nodejs.org) 18 or newer
- MongoDB running locally ([MongoDB Community](https://www.mongodb.com/try/download/community)) **or** a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster

### 2. Get the code
```bash
git clone <your-github-repo-link>
cd visitor-pass-system
```

### 3. Backend setup
```bash
cd server
npm install
cp .env.example .env      # on Windows: copy .env.example .env
```
Open `server/.env` and set at least:
```
MONGO_URI=mongodb://127.0.0.1:27017/visitor_pass_db
JWT_SECRET=any_long_random_text
```
(For Atlas, paste your Atlas connection string in `MONGO_URI`.)

Email and SMS are **optional**. If `SMTP_*` / `TWILIO_*` are empty, the messages are printed
in the server terminal instead of being sent, so the project still works for a demo.

### 4. Add demo data (seed script)
```bash
npm run seed
```
> Warning: this deletes the existing data of all collections and adds demo data.

### 5. Start the backend
```bash
npm run dev        # auto restarts on changes (or: npm start)
```
Server runs at http://localhost:5000

### 6. Frontend setup (new terminal)
```bash
cd client
npm install
npm run dev
```
Open http://localhost:5173

---

## Demo accounts (created by the seed script)

Password for all accounts: `password123`

| Role | Email |
|------|-------|
| Admin | admin@demo.com |
| Security | security@demo.com |
| Employee / Host | priya@demo.com, amit@demo.com |
| Visitor | visitor@demo.com |

Demo pass codes for the scanner: `VP-DEMO000001` (first scan = check-in) and
`VP-DEMO000002` (visitor already inside, scan = check-out).

---

## How to test the full flow

1. Login as **visitor@demo.com** -> *Pre-Register* -> choose host Priya -> send request.
2. Login as **priya@demo.com** -> *My Visitors* -> **Approve** the request.
3. Login as **security@demo.com** -> *Appointments* -> **Issue Pass** (the visitor gets email/SMS).
   Walk-in visitors can be registered from the *Walk-in* page, the pass is issued immediately.
4. Login again as the visitor -> *My Appointments* -> **View Pass** to see the QR and open the PDF badge.
5. As security open *Scanner* and scan the QR (or type the pass code) -> **Checked IN**. Scan again -> **Checked OUT**.
6. Open *Dashboard*, *Check Logs* and *Reports* to see the data, search/filter and **Export CSV**.

## API overview

| Method | Endpoint | Who | Purpose |
|--------|----------|-----|---------|
| POST | `/api/auth/register` | public | visitor sign up |
| POST | `/api/auth/login` | public | login, returns JWT |
| GET/POST/DELETE | `/api/users` | admin | manage staff |
| GET | `/api/users/hosts` | logged in | list of hosts |
| GET/POST | `/api/visitors` | admin, security | list / register visitor with photo |
| GET/PUT | `/api/visitors/me` | visitor | own profile and photo |
| GET/POST | `/api/appointments` | all roles | list / create (pre-register, invite, walk-in) |
| PUT | `/api/appointments/:id/status` | host, admin, visitor | approve / reject / cancel |
| POST | `/api/passes` | admin, security | issue pass |
| GET | `/api/passes/:id` , `/:id/pdf` | owner, staff | pass with QR / PDF badge |
| PUT | `/api/passes/:id/revoke` | admin, security | cancel pass |
| POST | `/api/checks/scan` | admin, security | check-in / check-out |
| GET | `/api/checks` | staff | logs (filters, `format=csv`) |
| GET | `/api/dashboard/stats` | staff | dashboard numbers |
| GET | `/api/dashboard/report` | staff | report (filters, `format=csv`) |

## Screenshots

Add your screenshots in a `screenshots/` folder and link them here:

- Login page
- Dashboard
- Pre-registration form
- Appointments (approve / issue pass)
- Digital pass with QR
- QR scanner
- Reports

## Demo video

Add the link of the demo video here: `<video link>`

## Notes
- Camera access for the QR scanner works on `localhost` or on `https`.
- Photos are saved in `server/uploads/` (max 2 MB, images only).
- Dates are compared using the server's local date, so a pass works only on its appointment day.

## Author
Your Name - Roll No. - Section
