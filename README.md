# Venkatesa Crackers — Diwali Chit PWA

A lightweight, installable **Progressive Web App (PWA)** for **Venkatesa Crackers** to run a 10-month Diwali Cracker Savings Scheme (`₹300/month` and `₹500/month`) with an identical website and mobile-app look and feel.

## Features
- **10-Month Schemes:** Silver (`₹300/mo → ₹3,300` crackers) & Gold (`₹500/mo → ₹5,500` crackers) with curated combo packs.
- **Full Price List & Box Estimator:** Searchable catalog of 163 cracker items with category filters and WhatsApp box sharing.
- **Member Passbook:** 10-month installment tracker + referral bonus counter backed by `data/members.json` and local phone storage.
- **Simple GPay Payment:** 1-tap `upi://pay` deep link + optional Merchant QR display (`assets/gpay-qr.png`) + WhatsApp payment receipt confirmation.
- **Installable Without Play Store:** Works directly in Chrome/Safari and installs onto Android/iOS home screens with offline caching via `sw.js`.

## Quick Setup
1. Edit `js/config.js`:
   - Set `shopName`, `upiId` (use your **Google Pay for Business** Merchant UPI ID), and `whatsappNumber`.
2. *(Optional)* Save your downloaded Google Pay for Business QR image as `assets/gpay-qr.png`.
3. Update `data/members.json` whenever you want to publish updated passbook records for customers.
4. Host for free on **GitHub Pages** (Settings → Pages → Deploy from `main` branch) so customers get HTTPS and one-tap PWA installation.

## Local Preview
```bash
python -m http.server 8080
```
Then open `http://localhost:8080`.
