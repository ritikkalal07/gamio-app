import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../api/axios";

function BookingForm() {
  const { id, time, price } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: localStorage.getItem("username") || "",
    email: localStorage.getItem("email") || "",
    phone: "",
    people: 1,
  });

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("token");
    if (!token) return setMessage("Please login to continue.");

    const bookingData = {
      venueId: id,
      date: new Date(Date.now() - new Date().getTimezoneOffset() * 60_000).toISOString().split("T")[0],
      time,
      people: Number(formData.people),
    };

    try {
      setLoading(true);
      const { data } = await API.post("/bookings/book", bookingData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!data.success || !data.booking) throw new Error(data.message || "Failed to reserve slot.");
      navigate("/pay", {
        state: {
          bookingData: {
            _id: data.booking._id,
            venueId: id,
            date: data.booking.date,
            time: data.booking.time,
            people: data.booking.people,
            price: data.booking.price,
          },
        },
      });
    } catch (err) {
      console.error(err);
      setMessage(err.response?.data?.message || "Booking failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: "400px", margin: "2rem auto", padding: "1rem", border: "1px solid #ddd", borderRadius: "8px" }}>
      <h2>Confirm Booking</h2>
      <p><strong>Slot:</strong> {time}</p>
      <p><strong>Price:</strong> ₹{price}</p>

      <form onSubmit={handleSubmit}>
        <label>Name:</label>
        <input type="text" name="username" value={formData.username} onChange={handleChange} required />

        <label>Email:</label>
        <input type="email" name="email" value={formData.email} onChange={handleChange} required />

        <label>Phone:</label>
        <input type="tel" name="phone" value={formData.phone} onChange={handleChange} required />

        <label>People:</label>
        <input type="number" name="people" min="1" value={formData.people} onChange={handleChange} required />

        <button type="submit" disabled={loading}>
          {loading ? "Booking..." : "Confirm Booking"}
        </button>
      </form>

      {message && <p style={{ marginTop: "1rem", color: "red" }}>{message}</p>}
    </div>
  );
}

export default BookingForm;
