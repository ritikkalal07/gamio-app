import { useEffect, useState } from "react";
import { CalendarDays, Clock3, Users } from "lucide-react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import API from "../api/axios";
import PageLoader, { ErrorNote } from "../components/PageLoader";
import { useApi } from "../hooks/useApi";
import { money } from "../lib/format";

function localDateValue(date = new Date()) {
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60_000).toISOString().slice(0, 10);
}

function requestedSlotTime(search) {
  const params = new URLSearchParams(search);
  return params.get("time") || params.get("start");
}

export default function BookSlot() {
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams();
  const venue = useApi(id ? `/venues/${id}` : null);
  const [slots, setSlots] = useState([]);
  const [selectedDate, setSelectedDate] = useState(
    () => new URLSearchParams(location.search).get("date") || localDateValue()
  );
  const [loadingSlots, setLoadingSlots] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [slotsError, setSlotsError] = useState(null);
  const [message, setMessage] = useState("");
  const [activeSlot, setActiveSlot] = useState(null);
  const [formData, setFormData] = useState({
    username: localStorage.getItem("username") || "",
    email: localStorage.getItem("email") || "",
    people: 1,
  });

  useEffect(() => {
    if (!id || !selectedDate) return undefined;
    const controller = new AbortController();
    async function fetchSlots() {
      setLoadingSlots(true);
      setSlotsError(null);
      setActiveSlot(null);
      try {
        const { data } = await API.get(`/slots/${id}`, {
          params: { date: selectedDate },
          signal: controller.signal,
        });
        if (!data.success || !Array.isArray(data.slots)) {
          throw new Error(data.message || "Availability response was invalid.");
        }
        setSlots(data.slots);
        const params = new URLSearchParams(location.search);
        const preferredTime = requestedSlotTime(location.search);
        const requestedDate = params.get("date");
        if (
          localStorage.getItem("token")
          && preferredTime
          && (!requestedDate || requestedDate === selectedDate)
        ) {
          setActiveSlot(data.slots.find(
            (slot) => slot.startTime === preferredTime && !slot.isBooked
          ) || null);
        }
      } catch (error) {
        if (error.name === "CanceledError" || error.name === "AbortError") return;
        console.error("Slot availability error:", error);
        setSlots([]);
        setSlotsError(error.response?.data?.message || error.message || "Could not load available slots.");
      } finally {
        if (!controller.signal.aborted) setLoadingSlots(false);
      }
    }
    fetchSlots();
    return () => controller.abort();
  }, [id, location.search, selectedDate]);

  const redirectToLogin = (slot) => {
    if (!slot) {
      navigate("/login");
      return;
    }
    const params = new URLSearchParams(location.search);
    params.set("date", selectedDate);
    params.set("start", slot.startTime);
    navigate("/login", {
      state: { from: { pathname: `${location.pathname}?${params.toString()}` } },
    });
  };

  const selectSlot = (slot) => {
    if (!localStorage.getItem("token")) {
      redirectToLogin(slot);
      return;
    }
    setActiveSlot(slot);
    setMessage("");
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: name === "people" ? Number(value) : value }));
  };

  const submitBooking = async (event) => {
    event.preventDefault();
    if (!activeSlot) {
      setMessage("Choose an available time before continuing.");
      return;
    }
    const token = localStorage.getItem("token");
    if (!token) {
      redirectToLogin(activeSlot);
      return;
    }
    setSubmitting(true);
    setMessage("");
    try {
      const { data } = await API.post("/bookings/book", {
        venueId: id,
        date: selectedDate,
        time: activeSlot.startTime,
        people: formData.people,
      }, { headers: { Authorization: `Bearer ${token}` } });
      if (!data.success || !data.booking) {
        throw new Error(data.message || "Booking could not be created.");
      }
      navigate("/pay", {
        state: {
          bookingData: {
            _id: data.booking._id,
            venueId: id,
            venueName: venue.data?.name,
            venuePlace: venue.data?.place,
            date: data.booking.date,
            time: data.booking.time,
            people: data.booking.people,
            price: data.booking.price,
          },
        },
      });
    } catch (error) {
      console.error("Booking request error:", error);
      if (error.response?.status === 401) {
        localStorage.removeItem("token");
        navigate("/login");
        return;
      }
      setMessage(error.response?.data?.message || error.message || "Could not complete the booking.");
    } finally {
      setSubmitting(false);
    }
  };

  if (venue.loading) return <PageLoader label="Loading venue" />;
  if (venue.error) return <div className="wrap" style={{ paddingTop: 40 }}><ErrorNote error={venue.error} onRetry={venue.reload} /></div>;
  if (!venue.data) {
    return <div className="wrap" style={{ paddingTop: 40 }}><div className="empty"><h3>Venue not found</h3><p>It may have been removed or is no longer available.</p></div></div>;
  }

  const game = venue.data;
  return (
    <div className="wrap">
      <header className="c-head" style={{ marginTop: 28 }}>
        <div><p className="eyebrow">Reserve your game</p><h1>{game.name}</h1><p>{game.city} · Select a date and an available time.</p></div>
      </header>
      <div className="book-layout">
        <div>
          <section className="book-step">
            <h2 className="book-step__title"><span className="book-step__num">1</span> Choose a date</h2>
            <div className="field" style={{ maxWidth: 280 }}>
              <label className="field__label" htmlFor="booking-date">Booking date</label>
              <input id="booking-date" className="input" type="date" min={localDateValue()} value={selectedDate}
                onChange={(event) => setSelectedDate(event.target.value)} />
            </div>
          </section>
          <section className="book-step">
            <h2 className="book-step__title"><span className="book-step__num">2</span> Choose an available time</h2>
            {slotsError ? <div className="notice notice--bad" role="alert">{slotsError}</div>
              : loadingSlots ? <p className="muted">Loading available times...</p>
                : slots.length === 0 ? <div className="empty"><h3>No slots available</h3><p>Choose another date to check availability.</p></div>
                  : (
                    <>
                      <div className="slot-grid">
                        {slots.map((slot) => {
                          const selected = activeSlot?._id === slot._id;
                          return (
                            <button key={slot._id} className={`slot${selected ? " is-picked" : ""}`} type="button"
                              aria-pressed={selected} disabled={slot.isBooked || loadingSlots} onClick={() => selectSlot(slot)}>
                              <span className="slot__time">{slot.startTime}</span>
                              <span className="slot__price">{money(slot.price)}</span>
                              <span className="faint">{slot.isBooked ? "Booked" : "Available"}</span>
                            </button>
                          );
                        })}
                      </div>
                      <div className="slot-legend"><span><i /> Available</span><span><i style={{ background: "var(--paper-2)" }} /> Booked</span></div>
                    </>
                  )}
          </section>
        </div>
        <aside className="summary card">
          <div className="summary__head">
            <span className="eyebrow" style={{ color: "#9aa49d" }}>Booking summary</span>
            <h3 style={{ marginTop: 6 }}>{game.name}</h3>
            <span style={{ fontSize: 14, opacity: .75 }}>{game.city}</span>
          </div>
          <div className="summary__body">
            <div className="summary__line"><span><CalendarDays size={16} /> Date</span><strong>{new Date(`${selectedDate}T00:00:00`).toLocaleDateString()}</strong></div>
            <div className="summary__line"><span><Clock3 size={16} /> Time</span><strong>{activeSlot?.startTime || "Choose a slot"}</strong></div>
            {activeSlot ? (
              <form onSubmit={submitBooking}>
                <div className="field">
                  <label className="field__label" htmlFor="booking-name">Full name</label>
                  <input className="input" id="booking-name" name="username" autoComplete="name" value={formData.username} onChange={handleChange} required />
                </div>
                <div className="field">
                  <label className="field__label" htmlFor="booking-email">Email</label>
                  <input className="input" id="booking-email" name="email" type="email" autoComplete="email" value={formData.email} onChange={handleChange} required />
                </div>
                <div className="field">
                  <label className="field__label" htmlFor="booking-people"><Users size={15} /> Number of players</label>
                  <input className="input" id="booking-people" name="people" type="number" min="1" max={game.players}
                    value={formData.people} onChange={handleChange} required />
                </div>
                <div className="summary__total"><span>Total</span><strong>{money(activeSlot.price)}</strong></div>
                {message && <div className="notice notice--bad" role="alert">{message}</div>}
                <button className="btn btn--accent btn--lg btn--block" type="submit" disabled={submitting}>
                  {submitting ? "Reserving..." : "Continue to payment"}
                </button>
              </form>
            ) : <p className="faint">Select an available time to continue.</p>}
            {message && !activeSlot && <div className="notice notice--bad" role="alert">{message}</div>}
          </div>
        </aside>
      </div>
    </div>
  );
}
