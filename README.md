# MAPLE CONNECT — Standalone Caregiver & Learning Portal

**MAPLE CONNECT** is a completely self-contained, transferable caregiver coordination, activity tracking, goal management, progress analytics, and growth reporting module built for the MAPLE ecosystem.

It requires **zero build steps, zero external CDNs, and zero backend dependencies**, and does not modify any existing MAPLE modules.

---

## Demo Login Credentials

- **Username:** `GUIDE`
- **Access PIN:** `1234`

Invalid or empty credentials are rejected with an inline validation alert.

---

## Folder Structure

```text
CONNECT/
├── index.html                          # Application entry point
├── README.md                           # Setup & usage guide
├── assets/
│   ├── maple-connect-logo.svg          # Brand logo & favicon
│   ├── caregiver-avatar.svg            # Caregiver profile avatar
│   └── care-network-illustration.svg   # Dashboard hero illustration
├── css/
│   ├── styles.css                      # Responsive light/dark/dyslexia-friendly styles
│   └── print.css                       # Dedicated print stylesheet for reports
├── data/
│   ├── demo-data.json                  # Reference JSON copy of the default demo dataset
│   └── demo-data.js                    # Self-contained dataset initializer (supports HTTP & file://)
└── js/
    ├── store.js                        # localStorage persistence, auth, CRUD, & analytics engine
    ├── charts.js                       # Pure SVG charts computed from live recorded data
    ├── pdf-generator.js                # Client-side PDF 1.4 binary generator for report downloads
    ├── views.js                        # UI view & modal renderers
    └── app.js                          # Routing, event handling, theme/reading toggles, & toasts
```

---

## Running Locally

### Option 1: Any Static HTTP Server (Recommended)
From inside `CONNECT` (or from `maple`):

```bash
# Python 3
python -m http.server 8080

# Or Node.js
npx serve .
```

Then open `http://localhost:8080/` (or `http://localhost:8080/CONNECT/` if served from the MAPLE root).

### Option 2: Direct Browser Open
You can also open `CONNECT/index.html` directly in any modern browser (`file://`). All scripts, SVG assets, charts, `localStorage` persistence, and PDF export work offline without a server.

---

## Implemented Features

1. **Authentication (`GUIDE` / `1234`)**: Validates credentials, rejects invalid logins, persists active sessions in `localStorage`, and supports clean Logout without erasing saved workspace data.
2. **Caregiver Dashboard**: Real-time KPI cards (Total Connections, Activities Completed, Development Goals, Weekly Engagement), Today & Priority Activities quick-completion checklist, 7-day engagement chart, Goal Milestones snapshot, and Recent Recorded Sessions feed.
3. **My Connections**: Search and filter by role (`Learner`, `Parent / Caregiver`, `Educator / Tutor`, `Therapist / Specialist`), add new connections, edit details, approve/pause/activate status, and delete connections.
4. **Activities**: Add, edit, filter, search, delete, and toggle completion status (`Pending`, `In Progress`, `Completed`). Completing or reopening an activity immediately updates Dashboard KPIs, Progress charts, and Growth Reports.
5. **Development Goals**: Create, modify, filter, increment/decrement (`+1` / `-1`), adjust via slider, and delete goals with automatic status progression (`On Track`, `Needs Attention`, `Achieved`).
6. **Progress Analytics**: Interactive SVG charts (7-Day Daily Minutes Bar Chart, Engagement Score Growth Trend Line Chart, Skill Domain Donut Chart, Domain Performance Table, and Recorded Session Log) calculated directly from actual recorded data, plus a **Log Session Data** modal and timeframe filter (`7 Days`, `30 Days`, `All Recorded`).
7. **Growth Reports & PDF Export**: Toggle between **Weekly Report (7 Days)** and **Monthly Report (30 Days)**, print via `@media print`, or click **Download PDF** to generate and download a formatted `.pdf` file offline.
8. **Responsive & Accessible**: Adaptive sidebar drawer for mobile, dyslexia-friendly reading spacing toggle (`Aa Reading`), Light/Dark theme toggle, and `Reset Demo` restore control.

---

## Transferability

To move or deploy **MAPLE CONNECT** elsewhere, copy the entire `CONNECT/` folder as-is. All asset, style, data, and script paths are relative (`./...`), with no external network requests.
