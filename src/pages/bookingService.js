import API from "../api/axios";

// Public / user endpoints
const getVenues = () => API.get("/games");

// fetch slots for a venue and date (frontend)
const getSlots = async (venueId, date, location = 'Ahmedabad') => {
  const res = await API.get(`/slots/${venueId}`, {
    params: { date, location },
  });
  return res.data.slots || [];
};

// Bookings endpoints (example existing)
// const createBooking = (data, token) => axios.post(`${API_URL}/bookings/book`, data, { headers: token ? { Authorization: `Bearer ${token}` } : {} });

// ----------------- Admin endpoints (Option B) -----------------

// Create slots (admin)
const adminCreateSlots = (payload) => API.post("/slots/admin", payload);

// Get slots for a venue (admin)
const adminGetSlots = (venueId) =>
  API.get(venueId ? `/slots/admin/${venueId}` : "/slots/admin");

// Delete a slot (admin)
const adminDeleteSlot = (slotId) => API.delete(`/slots/admin/${slotId}`);

// Export all
const bookingService = {
  getVenues,
  getSlots,
  adminCreateSlots,
  adminGetSlots,
  adminDeleteSlot,
  // add other functions you already had below...
};

export default bookingService;
