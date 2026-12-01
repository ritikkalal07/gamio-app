import { Link, useLocation, useNavigate } from "react-router-dom";
import { useEffect } from "react";

export default function PaymentSuccess() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const booking = state?.booking;
  const details = state?.details;

  useEffect(() => {
    if (!booking || !details) navigate("/my-bookings", { replace: true });
  }, [booking, details, navigate]);

  if (!booking || !details) return null;

  return (
    <div className="wrap section">
      <section className="card" style={{ maxWidth: 620, margin: "40px auto", padding: 32 }}>
        <p className="eyebrow">Payment complete</p>
        <h1 style={{ marginTop: 8 }}>Your booking is confirmed</h1>
        <p className="muted" style={{ marginTop: 12 }}>
          {state.emailSent
            ? `A ticket was sent to ${booking.email || "your account email"}.`
            : "Your payment is confirmed. The ticket email could not be sent; contact support if needed."}
        </p>
        <div className="booking-facts">
          <span>{booking.venueName || "Gamio venue"}</span>
          <span>{new Date(`${String(booking.date).slice(0, 10)}T00:00:00`).toLocaleDateString()}</span>
          <span>{booking.time}</span>
        </div>
        <p className="mono" style={{ marginTop: 18 }}>Reference: {details.id}</p>
        <div className="c-toolbar" style={{ marginTop: 24 }}>
          <Link className="btn btn--accent" to="/my-bookings">View my bookings</Link>
          <Link className="btn btn--ghost" to="/">Back home</Link>
        </div>
      </section>
    </div>
  );
}
