# Golu Pigeon Net Service (Professional Bird Netting Website)

A modern, high-conversion, and fully responsive website designed for **Golu Pigeon Net Service**. It includes an integrated **Custom Database** for customer reviews and a **Photo Upload System**.

---

## 🌟 Key Features

### 1. Premium and Modern Design (Rich Aesthetics)

- Premium color palette featuring Dark Navy, Emerald Green, and Cyan.
- 100% responsive design for mobile, tablet, and desktop devices.
- Direct Call and WhatsApp quick-access buttons in the header.
- Floating mobile action bar with Call Now, Free Inspection, and WhatsApp options.

### 2. Customer Review System with Custom Database & Photo Upload

- **Custom Database:** Uses the browser's modern IndexedDB engine with automatic fallback to `localStorage` and REST API.
- **Photo Upload:** Customers can upload or drag and drop photos of their balconies or installed nets directly into the review form.
- **Automatic Image Compression:** Large image files captured using mobile phones are automatically optimized using browser Canvas technology before being stored in the database.
- **Interactive 5-Star Selector:** Live star rating selection with dynamic text status.
- **Filters & Sorting:** Includes the following filtering options:
  - All Reviews
  - With Photos Only
  - 5 Stars Only
  - Newest First
- **Full Lightbox Zoom:** Customers can click on any review photo to view it in full-screen mode.
- **JSON Backup & Reset:** Allows downloading a complete JSON database backup or resetting the database to its default state with one click.

### 3. Interactive Price Estimator

- Enter the balcony length and height in feet.
- Select the required net quality:
  - Garware HDPE 1mm
  - Garware HDPE 1.5mm
  - Invisible Monofilament
  - SS Bird Spikes
- Instantly calculates the total square footage and estimated cost in Indian Rupees (₹).
- One-click **"Book on WhatsApp"** button automatically generates a WhatsApp message containing the complete measurement details and estimated price.

### 4. Services & High-Resolution Work Gallery

The website includes the following services:

- Balcony Pigeon Safety Nets
- Anti-Bird Spikes (SS 304 for AC Units and Ledges)
- Duct Area & Shaft Netting
- Children & Pet Safety Nets
- Window & Terrace Netting
- Cricket & Sports Practice Nets
- Before vs. After Comparison Section

### 5. Lead Generation & Instant Booking

- Free site measurement and inspection booking form.
- Direct WhatsApp chat integration: **+91 96549 26882**.

---

## 🚀 How to Run the Website

You can run this website using two simple methods.

### Method 1: Open Directly in a Browser (Zero Installation)

1. Double-click the `index.html` file inside the project folder.
2. The website will immediately open in any modern browser, such as Google Chrome, Microsoft Edge, Brave, or Safari.
3. The custom database will work directly inside the browser's IndexedDB, including photo uploads and customer review storage.

### Method 2: Run a Local Server (Built-in Local Web Server)

1. Double-click the `start_server.bat` file inside the project folder.
2. Using Windows built-in PowerShell, it will launch a local HTTP server and REST API at `http://localhost:8080/` and automatically open the website in your browser.
3. With this method, customer reviews will also be saved directly to the `data/reviews.json` file.

---

## 📁 Project Structure

```text
komal pigeon/
├── index.html            # Main webpage (HTML5, semantic structure, SEO metadata)
├── style.css             # Modern CSS3 design system (Flexbox, Grid, animations)
├── app.js                # IndexedDB database, image compressor, calculator logic
├── server.ps1            # Windows built-in PowerShell HTTP & REST API server
├── start_server.bat      # One-click server launcher
├── data/
│   └── reviews.json      # Custom database backup / initial seed data file
└── assets/
    └── images/
        ├── hero-net.jpg        # Premium balcony net hero image
        ├── bird-spikes.jpg     # Stainless steel bird spikes image
        ├── balcony-net.jpg     # Balcony safety net image
        ├── duct-net.jpg        # Duct area safety net image
        ├── review-sample-1.jpg # Customer balcony review photo
        └── review-sample-2.jpg # Customer window review photo
```

---

## ⚙️ Customization

- **Change Phone Number / WhatsApp Number:** Replace `9654926882` with your preferred number in both `index.html` and `app.js`.
- **Change Pricing / Rates:** Modify the values (such as 14, 18, and 24) inside the `#calcNetType` section of `index.html` according to your pricing requirements.
- **Service Areas:** Add your preferred location names in the Areas section of `index.html`.
