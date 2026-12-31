# Golu Pigeon Net Service (Cinematic Bird Netting Website)

A modern, high-conversion, animated website for **Golu Pigeon Net Service**, built with an interactive **Customer Reviews & Photo Upload Database**, **Visitor Email Notifications**, **Live Price Calculator**, and **Cinematic Motion Experience**.

---

## Key Features

1. **Cinematic Visual Experience & Animations**:
   - Full-screen hero banner with looping background video ([hero-pigeons-balcony.webm](assets/videos/hero-pigeons-balcony.webm)) and Ken Burns poster fallback ([hero-balcony-pigeons.jpg](assets/images/hero-balcony-pigeons.jpg))
   - Realistic ambient flying pigeons background canvas (`#flyingBirdsCanvas`) with smooth wing-flapping and soaring glide cycles
   - Automatic moving product showcase slider (Black GenX Pigeon Safety Net, Green GenX Pigeon Safety Net, Professional Balcony Net Installation, Zip Blind Installation) with manual arrows, slide indicators, and touch swipe
   - Smooth scroll-reveal animations (`IntersectionObserver`), hover zoom effects, and full `prefers-reduced-motion` accessibility support

2. **Visitor Email Notifications & Quick Star Rating**:
   - Automatic once-per-session visitor alert sent to the owner email (`sonikomal9710@gmail.com`) via FormSubmit and logged locally via `/api/notifications`
   - Interactive 1–5 star Quick Rating widget that updates the live review scoreboard and sends instant email alerts
   - Booking and full review submissions also trigger instant owner email notifications

3. **Customer Review Database & Photo Upload**:
   - **Browser + Server Storage**: IndexedDB engine with automatic `localStorage` and optional REST API (`/api/reviews`) fallback
   - **Photo Upload & Compression**: Drag-and-drop photo upload compressed client-side via Canvas before saving
   - **Continuously Moving Review Carousel**: Displays verified star ratings, comments, and installation photos with Pause/Resume, Previous/Next controls, and Lightbox zoom
   - **Filters, Sort & Backup**: Filter by photo or star rating, sort by newest/highest, export JSON backups, or reset to defaults

4. **Interactive Price Calculator & Services**:
   - Real-time balcony dimensions estimator (Length × Height) with net grade selection and optional SS Bird Spikes
   - 1-click WhatsApp quote & booking dispatch (`+91 96549 26882`)

---

## How to Run

### Option 1: Open Directly in Browser (Zero Installation)
1. Double-click `index.html` to open in Google Chrome, Microsoft Edge, or any modern browser.
2. Reviews, ratings, and photo uploads work out of the box using browser storage.

### Option 2: Run the Built-in Local Web Server
1. Double-click `start_server.bat`.
2. It launches PowerShell's lightweight HTTP & REST API server on `http://localhost:8080/` (with automatic fallback ports `8081`, `8085`, `3000`).
3. Reviews and visitor notifications are also saved locally in `data/reviews.json` and `data/notifications.json`.

---

## Project Structure

```text
├── index.html                           # Main semantic HTML5 page & SEO metadata
├── style.css                            # Modern CSS3 design system & cinematic animations
├── app.js                               # Animation engines, review database & email alerts
├── server.ps1                           # Built-in PowerShell HTTP & REST API server
├── start_server.bat                     # One-click local server launcher
├── data/
│   ├── reviews.json                     # Seed/backup customer reviews JSON
│   └── notifications.json               # Local visitor & rating notification log
└── assets/
    ├── videos/
    │   └── hero-pigeons-balcony.webm    # Optimized looping hero background video
    └── images/
        ├── golu-logo.png                # Brand logo & favicon
        ├── hero-balcony-pigeons.jpg     # Hero video poster & fallback image
        ├── slide-black-genx.jpg         # Black GenX Pigeon Safety Net showcase
        ├── slide-green-genx.jpg         # Green GenX Pigeon Safety Net showcase
        ├── slide-zip-blind.jpg          # Zip Blind Installation showcase
        ├── hero-net.jpg                 # Balcony pigeon net installation
        ├── bird-spikes.jpg              # Stainless steel anti-bird spikes
        ├── balcony-net.jpg              # Professional balcony safety net
        ├── duct-net.jpg                 # Duct area shaft netting
        ├── review-sample-1.jpg          # Customer balcony installation photo
        └── review-sample-2.jpg          # Customer window & AC netting photo
```

---

## Customization

- **Phone / WhatsApp Number**: Update `9654926882` in `index.html` and `app.js`.
- **Owner Notification Email**: Update `OWNER_NOTIFICATION_CONFIG.email` and `formSubmitEndpoint` in `app.js`, and the footer link in `index.html`.
- **Rates & Pricing**: Update option values inside `#calcNetType` in `index.html`.
