---

# 🎮 Gamio — MERN Stack Venue Booking Platform

Gamio is a **full-stack MERN application** designed to automate the process of booking sports venues and game zones.
It provides a seamless experience for users to browse venues, book available slots, make secure payments, and receive digital tickets, while giving admins powerful tools to manage venues and bookings efficiently.

---

## 🚀 Project Overview

Traditional venue booking is often manual and time-consuming. Gamio solves this problem by providing an **end-to-end online booking system** with real-time availability, payment integration, and automated ticket generation.

The project is built using the **MERN stack (MongoDB, Express, React, Node.js)** and follows the **MVC architecture** on the backend for clean and maintainable code.

---

## 🧩 Key Features

### 👤 User Features

* Browse available venues and game zones
* View venue details and available time slots
* Book venues by selecting date, time, and price
* Secure online payment using **PayPal**
* Automatic **PDF ticket generation** after successful booking
* Clean, responsive UI optimized for mobile users

### 🛠 Admin Features

* Add, update, and delete venues
* Manage time slots and pricing
* Bulk upload game/venue records using **CSV/XLSX files**
* View and manage all bookings
* User-friendly admin dashboard

---

## 🏗 Architecture (MVC Pattern)

Gamio’s backend strictly follows the **MVC (Model–View–Controller)** pattern:

### **Model**

* Defined using **Mongoose schemas**
* Handles database structure for Users, Venues, and Bookings

### **View**

* Implemented using **React**
* Displays UI, forms, venue listings, and booking pages

### **Controller**

* Handles business logic
* Processes requests, communicates with models, and sends responses

This separation ensures scalability, maintainability, and cleaner code.

---

## 🛠 Tech Stack

### Frontend

* React.js
* React Router
* Axios
* CSS / Tailwind / Custom UI
* SweetAlert2 for notifications

### Backend

* Node.js
* Express.js
* MongoDB
* Mongoose
* Multer (file uploads)
* CSV-Parser / XLSX (bulk uploads)
* PayPal SDK
* PDF generation libraries

### Deployment

* Frontend deployment on **Vercel**
* API deployment on **Render**
* MongoDB Atlas for the production database

---

## 🔄 Application Flow

1. User visits the Gamio website
2. React frontend fetches venue data using Axios
3. User selects a venue and time slot
4. Booking details are sent to Express backend
5. Backend validates and stores booking in MongoDB
6. PayPal payment is initiated and verified
7. Payment is marked “Paid” and the booking is confirmed
8. Backend generates a **PDF ticket**
9. Backend emails the user a PDF ticket

---


## Local setup

Use Node.js 18 for the backend. Keep real credentials in ignored `.env` files or hosting
provider environment settings; never commit them.

### Frontend

1. Copy `.env.example` to `.env`.
2. Set `REACT_APP_API_URL` to the backend URL (locally, `http://localhost:5000`).
3. Set `REACT_APP_PAYPAL_CLIENT_ID` to a PayPal Sandbox client ID for local testing.
4. Run `npm ci`, then `npm start`.

### Backend

1. In the backend repository, copy `.env.example` to `.env`.
2. Set MongoDB Atlas/local MongoDB, a unique `JWT_SECRET`, SMTP settings, and PayPal
   Sandbox server credentials (`PAYPAL_CLIENT_ID` and `PAYPAL_SECRET`).
3. Run `npm ci`, then `npm start`.

## Deployment

1. Deploy the backend repository on Render using its `render.yaml` blueprint. Add the
   required environment values in Render; set `FRONTEND_URL` to the Vercel site origin.
2. Deploy this frontend repository on Vercel. Set `REACT_APP_API_URL` to the Render
   service URL and `REACT_APP_PAYPAL_CLIENT_ID` to the matching PayPal client ID.
3. For live payments, configure the PayPal live client ID and secret on Vercel/Render
   and set backend `PAYPAL_API_BASE_URL` to `https://api-m.paypal.com`. Redeploy both
   services after changing environment values.
4. Verify `/health`, user login, venue availability, sandbox booking/payment, and ticket
   email before switching to live payment credentials.

Vercel and Render deploy from connected Git branches. Changes remain local until they
are committed and pushed; no deployment or push is performed by this integration work.

The Arena-inspired interface includes adapted MIT-licensed components; see
[`LICENSE-Arena`](./LICENSE-Arena) for the required attribution and license terms.

---

## 🔮 Future Enhancements

* Live slot availability refresh
* Admin audit logs
* Cloud storage for venue images

---

## 👨‍💻 Team Members

* **Ritik Kalal** – MERN Stack Developer
  *(Backend, Frontend, Payment Integration, PDF Generation, Overall Architecture)*

* **Aryan Gayani** – **Backend Developer**
  *(API Development, Database Management, Controllers & Routes)*

* **Pradip patil** – **Frontend Developer**
  *(UI Design, React Components, Responsiveness, User Experience)*

---

## 📌 Maintained By

This project is collaboratively developed and maintained by the **Gamio Team**, focusing on building a scalable and real-world MERN stack booking solution.

---


