# Gamio

**Repository owner: Ritik Kalal**

Gamio is a sports venue discovery and booking platform. Players can browse venues,
check available time slots, reserve a session, and pay online. Venue administrators
can manage venues, availability, bookings, and imported listings.

- **Live site:** [gamio-app.vercel.app](https://gamio-app.vercel.app)
- **Production API:** [gamio-backend-js6q.onrender.com](https://gamio-backend-js6q.onrender.com)
- **API health:** [gamio-backend-js6q.onrender.com/health](https://gamio-backend-js6q.onrender.com/health)

## Features

### Player experience

- Browse sports, venues, and venue details.
- Check availability by date and choose a time slot.
- Reserve a slot and complete payment through PayPal.
- Recover pending checkout and review bookings.
- Receive an emailed ticket after the server verifies payment.

### Administration

- Manage venues, slots, pricing, and bookings.
- Review users, payments, and feedback.
- Import venue data from CSV and spreadsheet files.

## Architecture

The React application communicates with the Express API. The API stores users,
venues, slots, and bookings in MongoDB. PayPal order creation and capture are
verified on the server; email and ticket generation also run on the backend.

## Technology

- **Frontend:** React, React Router, Axios, and custom responsive CSS.
- **Backend:** Node.js, Express, and Mongoose.
- **Services:** MongoDB Atlas, PayPal, and SMTP email.
- **Hosting:** Vercel for the frontend and Render for the API.

The backend is maintained in the
[gamio-backend repository](https://github.com/ritikkalal07/gamio-backend).

## Run locally

Use Node.js 18 for the backend. Keep real credentials in ignored `.env` files or
hosting-provider settings; never commit them.

### Frontend

1. Copy `.env.example` to `.env`.
2. Set `REACT_APP_API_URL` to the backend origin, such as `http://localhost:5000`.
3. Set `REACT_APP_PAYPAL_CLIENT_ID` to a PayPal Sandbox client ID.
4. Run `npm ci`, then `npm start`.

### Backend

1. In the backend repository, copy `.env.example` to `.env`.
2. Configure MongoDB, a unique `JWT_SECRET`, SMTP, and PayPal Sandbox credentials.
3. Run `npm ci`, then `npm start`.
4. Check `http://localhost:5000/health`.

Run frontend tests with `CI=true npm test -- --watchAll=false --runInBand`.
Run backend tests with `npm test`.

## Deployment

1. Deploy the backend to Render using its `render.yaml` blueprint. Configure the
   required environment variables and set `FRONTEND_URL` to
   `https://gamio-app.vercel.app`.
2. Deploy the frontend to Vercel. Set `REACT_APP_API_URL` to the Render service
   origin `https://gamio-backend-js6q.onrender.com` and
   `REACT_APP_PAYPAL_CLIENT_ID` to the matching PayPal client ID.
3. For live payments, configure the matching live client ID and secret, and set
   backend `PAYPAL_API_BASE_URL` to `https://api-m.paypal.com`. Redeploy both
   services after changing environment values.
4. Before enabling live payments, verify health, authentication, venue availability,
   a Sandbox booking and payment, and ticket email delivery.

The frontend PayPal client ID and backend PayPal client ID/secret must all belong to
the same Sandbox or Live app. Never put `PAYPAL_SECRET` in Vercel or frontend code.

## Security and administration

- Do not commit `.env` files, API secrets, or database credentials.
- Public registration does not grant administrator access. Grant admin privileges
  only through a trusted database administration tool.
- Use Sandbox credentials for local testing and validate payment behavior before
  accepting live transactions.

## License and attribution

The Arena-inspired interface includes adapted MIT-licensed components. See
[`LICENSE-Arena`](./LICENSE-Arena) for the applicable license and attribution terms.

## Maintainer

**Ritik Kalal** — Gamio platform development and maintenance.

Deployments use the repositories' configured Git branches. Changes are published
only after they are committed and pushed.
