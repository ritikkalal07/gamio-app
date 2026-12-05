# Gamio - Sports Venue Booking Platform

Gamio is a web platform for discovering sports venues, checking time-slot availability, booking sessions, and paying online. Administrators can manage venue listings, schedules, and bookings.

- **Live application:** https://gamio-app.vercel.app
- **Backend API:** https://gamio-backend-js6q.onrender.com
- **API health:** https://gamio-backend-js6q.onrender.com/health
- **Backend repository:** https://github.com/ritikkalal07/gamio-backend

## Features

### Players

- Browse sports and venue listings
- View venue details and availability by date
- Reserve a time slot and continue to checkout
- Resume pending checkout and review bookings
- Receive a ticket after the backend verifies payment

### Administrators

- Create, update, and remove venue listings
- Create and manage availability slots and pricing
- Review users, bookings, payments, and contact messages
- Import venue data from CSV and Excel files

## Architecture

The React application communicates with the Gamio Express API. The API stores users, venues, slots, and bookings in MongoDB. The backend verifies PayPal orders and captures before confirming a booking; ticket generation and email delivery are also handled by the backend.

```text
Player or administrator
        |
        v
React frontend hosted on Vercel
        |
        v
Express API hosted on Render
        |
        +---- MongoDB
        +---- PayPal
        +---- SMTP email and ticket delivery
```

## Technology

- **Frontend:** React, React Router, Axios, responsive CSS
- **Backend:** Node.js, Express, Mongoose
- **Database:** MongoDB
- **Payments:** PayPal
- **Hosting:** Vercel frontend and Render backend

## Run locally

Use Node.js 18 for the backend. Keep credentials in local `.env` files or hosting-provider settings; never commit them.

### Frontend

1. Copy `.env.example` to `.env`.
2. Set `REACT_APP_API_URL` to the backend origin, such as `http://localhost:5000`.
3. Set `REACT_APP_PAYPAL_CLIENT_ID` to a PayPal Sandbox client ID.
4. Install dependencies and start the frontend:

   ```bash
   npm ci
   npm start
   ```

### Backend

1. In the backend repository, copy `.env.example` to `.env`.
2. Configure MongoDB, `JWT_SECRET`, SMTP, and PayPal Sandbox credentials.
3. Install dependencies and start the API:

   ```bash
   npm ci
   npm start
   ```

4. Check `http://localhost:5000/health`.

## Tests and production build

Run the frontend tests:

```bash
CI=true npm test -- --watchAll=false --runInBand
```

Create a production build:

```bash
npm run build
```

Run backend tests from the backend repository:

```bash
npm test
```

## Deployment

### Backend on Render

Deploy the backend repository using its `render.yaml` Blueprint. Configure MongoDB, JWT, SMTP, and PayPal environment variables in Render. Set `FRONTEND_URL` to:

```text
https://gamio-app.vercel.app
```

### Frontend on Vercel

Set these environment variables in Vercel:

| Variable | Value |
| --- | --- |
| `REACT_APP_API_URL` | `https://gamio-backend-js6q.onrender.com` |
| `REACT_APP_PAYPAL_CLIENT_ID` | Client ID for the matching PayPal app |

Redeploy after changing environment variables. The PayPal client ID and backend PayPal credentials must belong to the same Sandbox or Live application. Never put `PAYPAL_SECRET` in Vercel or frontend code.

Test a complete Sandbox booking and payment before enabling live transactions.

## Security

- Do not commit `.env` files, API secrets, or database credentials.
- Rotate any credential that may have been exposed; removing a file does not erase it from Git history.
- Use Sandbox credentials for local testing.
- Public registration does not grant administrator access.

## License and attribution

The Arena-inspired interface contains adapted MIT-licensed components. See [`LICENSE-Arena`](./LICENSE-Arena) for the applicable license and attribution terms.
