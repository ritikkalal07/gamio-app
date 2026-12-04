import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import API from "../api/axios";
import PaymentPage from "./PaymentPage";

jest.mock("../api/axios", () => ({
  __esModule: true,
  default: { get: jest.fn(), post: jest.fn() },
}));

const originalPayPal = window.paypal;

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem("token", "player-token");
  jest.clearAllMocks();
  window.paypal = {
    Buttons: jest.fn(() => ({
      render: jest.fn().mockResolvedValue(undefined),
      close: jest.fn(),
    })),
  };
});

afterAll(() => {
  if (originalPayPal) window.paypal = originalPayPal;
  else delete window.paypal;
});

test("restores a pending booking when checkout is reopened from its URL", async () => {
  API.get.mockResolvedValue({
    data: {
      success: true,
      bookings: [{
        _id: "booking-1",
        venueId: { _id: "venue-1", name: "Football Turf", place: "Demo facility" },
        date: "2099-12-30",
        time: "19:00",
        people: 2,
        price: 500,
        status: "Pending",
        paymentStatus: "Pending",
      }],
    },
  });

  render(
    <MemoryRouter initialEntries={["/pay?bookingId=booking-1"]}>
      <Routes>
        <Route path="/pay" element={<PaymentPage />} />
      </Routes>
    </MemoryRouter>
  );

  expect(await screen.findByRole("heading", { name: "Complete your booking" })).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "Football Turf" })).toBeInTheDocument();
  expect(API.get).toHaveBeenCalledWith(
    "/bookings",
    expect.objectContaining({ headers: { Authorization: "Bearer player-token" } })
  );
  expect(window.paypal.Buttons).toHaveBeenCalled();
});
