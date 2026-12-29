# Meesho Clone - Full-Stack E-Commerce Platform

A production-ready, mobile-first clone of **Meesho** built with **Next.js (App Router)**, **Tailwind CSS**, **TypeScript**, and **Paytm Payment Gateway** integration, configured for **100% Free Hosting on Netlify**.

---

## 🌟 Key Features

* **Exact Meesho Design & Theme**:
  * Signature magenta/deep pink palette (`#9F2089`) with clean cards and typography.
  * Vector Meesho SVG Logo and brand assets.
  * Header with live product & category search, App download modal, Profile flyout, and reactive Cart counter.
  * Mega-menu category navigation (Women Ethnic, Western, Men, Kids, Home & Kitchen, Beauty, Jewellery, Bags, Electronics).
  * Promotional Hero Banner with trust guarantees (Free Delivery, 7-Day Easy Returns, Cash on Delivery).
  * Meesho Product Feed with green rating badges (`4.2 ★`), Free Delivery labels, crossed-out MRP, and discount percentage tags.
* **Product Detail Page (`/product/[id]`)**:
  * Multi-image gallery with high-resolution image switcher.
  * Size selector (`S, M, L, XL, XXL, Free Size`) with size guide.
  * Live 6-digit Indian PIN code delivery checker.
  * Detailed product specifications (Fabric, Pattern, Dispatch time, Seller profile).
  * Instant "Add to Cart" and "Buy Now" flow.
* **Shopping Cart (`/cart`)**:
  * Product quantity adjuster (+/-) and remove option.
  * Coupon discount codes (`MEESHO100`, `PAYTM50`).
  * Price breakdown: Total MRP, Discount, Free Shipping, and Order Total.
* **Meesho Multi-Step Checkout (`/checkout`)**:
  * **Step 1 - Delivery Details**: Recipient name, 10-digit mobile number, House/Building, Road/Colony, Pincode, City, State, and Landmark.
  * **Step 2 - Payment Gateway**:
    * **Paytm Payment Gateway**: Seamless modal supporting Paytm UPI, QR Code, Paytm Wallet, Net Banking, and Cards.
    * **Cash on Delivery (COD)**.
* **Order Tracking & Confirmation (`/order-success/[orderId]`)**:
  * Green success badge, generated order ID, Paytm transaction reference, and step-by-step shipment delivery tracker.
* **Supplier & Admin Dashboard (`/dashboard`)**:
  * Live stats (Total Revenue, Total Orders, Active Catalog, 0% Commission status).
  * "Add New Product" modal with live catalog publishing.
  * Order fulfillment management table (Ordered -> Shipped -> Out for Delivery -> Delivered).

---

## 🚀 How to Run Locally

1. Install dependencies (already installed in workspace):
   ```bash
   npm run dev
   ```
2. Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 💳 Paytm Payment Gateway Setup

The application includes an interactive Paytm Payment modal with a built-in sandbox simulator for instant testing.

To connect your live/staging Paytm Merchant credentials:
1. Register on [Paytm Developer Dashboard](https://dashboard.paytm.com/next/apikeys).
2. Copy `.env.example` to `.env.local`:
   ```env
   PAYTM_MID=YOUR_MERCHANT_ID
   PAYTM_MERCHANT_KEY=YOUR_MERCHANT_KEY
   PAYTM_WEBSITE=WEBSTAGING
   ```

---

## 🌐 100% Free Deployment to Netlify

This project is pre-configured with `netlify.toml` for seamless Netlify deployment:

1. Push your repository to **GitHub**:
   ```bash
   git init
   git add .
   git commit -m "Initial commit of Meesho clone"
   git remote add origin https://github.com/YOUR_USERNAME/meesho-clone.git
   git push -u origin main
   ```
2. Go to **[Netlify](https://app.netlify.com)**:
   * Click **"Add new site"** -> **"Import an existing project"** -> Select **GitHub**.
   * Pick your `meesho-clone` repository.
   * Netlify automatically reads `netlify.toml` (`npm run build` & `.next`).
3. Click **"Deploy Site"**!
   * Your Meesho clone will be live with a free custom SSL domain (e.g. `your-meesho.netlify.app`).
