import { useEffect, useMemo, useState } from "react";
import { CalendarDays, Clock3, UserRound } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import API from "../api/axios";
import PageLoader from "../components/PageLoader";
import { money } from "../lib/format";

const TABS = [
  { id: "upcoming", label: "Upcoming bookings" },
  { id: "history", label: "Booking history" },
  { id: "account", label: "Account details" },
];

function dateOnly(value) {
  return String(value || "").slice(0, 10);
}

export default function Dashboard({ initialTab = "upcoming" }) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(initialTab);
  const [user] = useState({
    name: localStorage.getItem("username") || "",
    email: localStorage.getItem("email") || "",
  });
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login", { replace: true });
      return;
    }

    let active = true;
    API.get("/bookings", { headers: { Authorization: `Bearer ${token}` } })
      .then(({ data }) => {
        if (!data.success || !Array.isArray(data.bookings)) {
          throw new Error(data.message || "Bookings response was invalid.");
        }
        if (active) setBookings(data.bookings);
      })
      .catch((requestError) => {
        console.error("Account bookings error:", requestError);
        if (active) setError(requestError.response?.data?.message || requestError.message || "Your bookings could not be loaded.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [navigate]);

  const today = new Date(Date.now() - new Date().getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
  const upcomingBookings = useMemo(
    () => bookings.filter((booking) => dateOnly(booking.date) >= today && booking.status !== "Cancelled"),
    [bookings, today]
  );
  const pastBookings = useMemo(
    () => bookings.filter((booking) => dateOnly(booking.date) < today || booking.status === "Cancelled"),
    [bookings, today]
  );

  const cancelBooking = async (booking) => {
    if (!window.confirm("Cancel this booking?")) return;
    try {
      const { data } = await API.delete(`/bookings/${booking._id}`);
      if (!data.success) throw new Error(data.message || "Booking could not be cancelled.");
      setBookings((current) => current.map((item) =>
        item._id === booking._id ? { ...item, status: "Cancelled" } : item
      ));
      setNotice(data.message || "Booking cancelled.");
      setError("");
    } catch (requestError) {
      console.error("Booking cancellation error:", requestError);
      setError(requestError.response?.data?.message || "Booking could not be cancelled.");
    }
  };

  if (loading) return <PageLoader label="Loading your account" />;
  const visibleBookings = activeTab === "history" ? pastBookings : upcomingBookings;

  return (
    <div className="wrap section user-dashboard">
      <header className="c-head">
        <div><p className="eyebrow">Player account</p><h1>My Gamio</h1><p>Manage your bookings and account details.</p></div>
        <Link className="btn btn--accent" to="/play">Find a game</Link>
      </header>
      <div className="dashboard__layout">
        <nav className="dashboard__tabs" aria-label="Account sections">
          {TABS.map((tab) => (
            <button key={tab.id} type="button" className={`tab__link${activeTab === tab.id ? " active" : ""}`}
              aria-current={activeTab === tab.id ? "page" : undefined}
              onClick={() => { setActiveTab(tab.id); setNotice(""); setError(""); }}>
              {tab.label}
            </button>
          ))}
        </nav>
        <section className="dashboard__content" aria-live="polite">
          {error && <div className="notice notice--bad" role="alert">{error}</div>}
          {notice && <div className="notice notice--ok" role="status">{notice}</div>}
          {activeTab === "account" ? (
            <div className="card">
              <p className="eyebrow">Account details</p>
              <h2 style={{ marginTop: 6 }}>{user.name || "Gamio player"}</h2>
              <p className="muted" style={{ marginTop: 8 }}>{user.email || "No email address saved"}</p>
            </div>
          ) : visibleBookings.length === 0 ? (
            <div className="empty">
              <CalendarDays aria-hidden="true" />
              <h3>{activeTab === "history" ? "No booking history yet" : "No upcoming bookings"}</h3>
              <p>Find a venue and book a time for your next game.</p>
              <Link className="btn btn--accent" to="/play">Browse games</Link>
            </div>
          ) : (
            <div className="booking-list">
              {visibleBookings.map((booking) => {
                const venueId = booking.venueId?._id || booking.venueId;
                const venueName = booking.venueId?.name || "Booked venue";
                return (
                  <article className="booking__item card" key={booking._id}>
                    <div className="booking__details">
                      <p className="eyebrow">{booking.venueId?.place || "Gamio venue"}</p>
                      <h3>{venueName}</h3>
                      <div className="booking-facts">
                        <span><CalendarDays /> {new Date(`${dateOnly(booking.date)}T00:00:00`).toLocaleDateString()}</span>
                        <span><Clock3 /> {booking.time}</span>
                        <span><UserRound /> {booking.people || 1} players</span>
                      </div>
                      <strong>{money(booking.price)}</strong>
                    </div>
                    <div className="booking__actions">
                      <span className={`pill ${booking.status === "Cancelled" ? "pill--bad" : "pill--ok"}`}>{booking.status}</span>
                      {activeTab === "upcoming" ? (
                        <>
                          {booking.status === "Pending" && booking.paymentStatus !== "Paid" && (
                            <Link className="btn btn--accent" to={`/pay?bookingId=${encodeURIComponent(booking._id)}`}>
                              Complete payment
                            </Link>
                          )}
                          {booking.paymentStatus !== "Paid" && (
                            <button className="btn btn--ghost" type="button" onClick={() => cancelBooking(booking)}>
                              Cancel booking
                            </button>
                          )}
                        </>
                      ) : (
                        <Link className="btn btn--ghost" to={venueId ? `/venues/${venueId}` : "/play"}>Book again</Link>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
