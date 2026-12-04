import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import API from "../api/axios";
import PageLoader from "../components/PageLoader";
import { money } from "../lib/format";

export default function PaymentPage() {
  const paypalRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();
  const routeBooking = location.state?.bookingData;
  const bookingId = routeBooking?._id || new URLSearchParams(location.search).get("bookingId");
  const [booking, setBooking] = useState(routeBooking || null);
  const [loadingBooking, setLoadingBooking] = useState(!routeBooking && Boolean(bookingId));
  const [bookingError, setBookingError] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (routeBooking) {
      setBooking(routeBooking);
      setLoadingBooking(false);
      return undefined;
    }
    if (!bookingId) {
      setLoadingBooking(false);
      return undefined;
    }

    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login", {
        replace: true,
        state: { from: { pathname: `/pay?bookingId=${encodeURIComponent(bookingId)}` } },
      });
      return undefined;
    }

    let active = true;
    setLoadingBooking(true);
    setBookingError("");
    API.get("/bookings", { headers: { Authorization: `Bearer ${token}` } })
      .then(({ data }) => {
        if (!data.success || !Array.isArray(data.bookings)) {
          throw new Error(data.message || "Bookings response was invalid.");
        }
        const savedBooking = data.bookings.find((item) => item._id === bookingId);
        if (!savedBooking) throw new Error("This booking was not found in your account.");
        const venue = typeof savedBooking.venueId === "object" ? savedBooking.venueId : null;
        if (active) {
          setBooking({
            _id: savedBooking._id,
            venueId: venue?._id || savedBooking.venueId,
            venueName: venue?.name || "Gamio venue",
            venuePlace: venue?.place || "",
            date: savedBooking.date,
            time: savedBooking.time,
            people: savedBooking.people,
            price: savedBooking.price,
            status: savedBooking.status,
            paymentStatus: savedBooking.paymentStatus,
          });
        }
      })
      .catch((requestError) => {
        console.error("Restore booking for payment error:", requestError);
        if (requestError.response?.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("loggedIn");
          navigate("/login", {
            replace: true,
            state: { from: { pathname: `/pay?bookingId=${encodeURIComponent(bookingId)}` } },
          });
          return;
        }
        if (active) setBookingError(requestError.response?.data?.message || requestError.message || "Your booking could not be loaded.");
      })
      .finally(() => {
        if (active) setLoadingBooking(false);
      });
    return () => { active = false; };
  }, [bookingId, navigate, routeBooking]);

  useEffect(() => {
    if (!booking?._id || !paypalRef.current) return undefined;
    if (booking.status && booking.status !== "Pending") return undefined;
    if (!window.paypal) {
      setError("PayPal checkout could not be loaded. Refresh and try again.");
      return undefined;
    }

    const container = paypalRef.current;
    container.innerHTML = "";
    const buttons = window.paypal.Buttons({
      style: { layout: "vertical", color: "gold", shape: "rect", label: "pay" },
      createOrder: async () => {
        setError("");
        const { data } = await API.post("/payments/create-order", { bookingId: booking._id });
        if (!data.success || !data.id) throw new Error(data.message || "Could not start PayPal checkout.");
        return data.id;
      },
      onApprove: async (paypalData) => {
        setLoading(true);
        setError("");
        try {
          const { data } = await API.post("/payments/capture-order", {
            bookingId: booking._id,
            orderId: paypalData.orderID,
          });
          if (!data.success || !data.booking) {
            throw new Error(data.message || "Payment confirmation failed.");
          }
          navigate("/payment-success", {
            replace: true,
            state: {
              booking: {
                ...booking,
                email: localStorage.getItem("email") || "",
                transactionId: data.booking.transactionId,
              },
              details: { id: data.booking.transactionId },
              emailSent: data.emailSent,
            },
          });
        } catch (requestError) {
          console.error("PayPal capture error:", requestError);
          setError(requestError.response?.data?.message || requestError.message || "Payment could not be confirmed.");
          setLoading(false);
        }
      },
      onError: (paypalError) => {
        console.error("PayPal checkout error:", paypalError);
        setError("PayPal checkout failed. Please try again.");
        setLoading(false);
      },
      onCancel: () => setError("Payment was cancelled. Your slot is temporarily reserved for 30 minutes."),
    });

    buttons.render(container).catch((renderError) => {
      console.error("PayPal button rendering error:", renderError);
      setError("PayPal checkout could not be loaded.");
    });

    return () => {
      if (buttons.close) buttons.close();
      container.innerHTML = "";
    };
  }, [booking, navigate]);

  if (loadingBooking) return <PageLoader label="Loading your booking" />;

  if (!booking?._id) {
    return (
      <div className="wrap section">
        <div className="empty">
          <h2>{bookingError ? "Unable to load booking" : "Booking not found"}</h2>
          <p>{bookingError || "Start again by choosing an available venue slot."}</p>
          {bookingError && <Link className="btn btn--ghost" to="/my-bookings">My bookings</Link>}
          <Link className="btn btn--accent" to="/venues">Browse venues</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="wrap section">
      <header className="c-head">
        <div><p className="eyebrow">Secure checkout</p><h1>Complete your booking</h1><p>Your reservation is held while you complete payment.</p></div>
      </header>
      <div className="book-layout">
        <section className="card" style={{ padding: 24 }}>
          <p className="eyebrow">Booking summary</p>
          <h2 style={{ marginTop: 8 }}>{booking.venueName || "Gamio venue"}</h2>
          <p className="muted">{booking.venuePlace || ""}</p>
          <div className="booking-facts">
            <span>{new Date(`${String(booking.date).slice(0, 10)}T00:00:00`).toLocaleDateString()}</span>
            <span>{booking.time}</span>
            <span>{booking.people || 1} players</span>
          </div>
          <div className="summary__total"><span>Total</span><strong>{money(booking.price)}</strong></div>
        </section>
        <section className="card" style={{ padding: 24 }}>
          {booking.status && booking.status !== "Pending" ? (
            <>
              <p className="eyebrow">Payment status</p>
              <h2 style={{ marginTop: 8 }}>{booking.paymentStatus === "Paid" ? "Payment complete" : "Booking unavailable"}</h2>
              <p className="muted" style={{ marginTop: 10 }}>
                {booking.paymentStatus === "Paid"
                  ? "This booking has already been paid."
                  : "This booking is no longer awaiting payment."}
              </p>
              <Link className="btn btn--accent" to="/my-bookings">View my bookings</Link>
            </>
          ) : (
            <>
              <p className="eyebrow">PayPal</p>
              <h2 style={{ marginTop: 8 }}>Pay securely</h2>
              <p className="muted" style={{ margin: "10px 0 20px" }}>Payment is verified by the Gamio server before the booking is confirmed.</p>
              {error && <div className="notice notice--bad" role="alert">{error}</div>}
              {loading && <p className="muted" role="status">Confirming payment...</p>}
              <div ref={paypalRef} />
            </>
          )}
        </section>
      </div>
    </div>
  );
}
