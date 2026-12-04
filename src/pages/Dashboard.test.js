import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import API from "../api/axios";
import Dashboard from "./Dashboard";

jest.mock("../api/axios", () => ({
  __esModule: true,
  default: { get: jest.fn(), delete: jest.fn() },
}));

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem("token", "player-token");
  jest.clearAllMocks();
  API.get.mockResolvedValue({
    data: {
      success: true,
      bookings: [
        {
          _id: "pending-1",
          venueId: { _id: "venue-1", name: "Pending venue", place: "Demo facility" },
          date: "2099-12-30",
          time: "19:00",
          people: 2,
          price: 500,
          status: "Pending",
          paymentStatus: "Pending",
        },
        {
          _id: "paid-1",
          venueId: { _id: "venue-2", name: "Paid venue", place: "Demo facility" },
          date: "2099-12-31",
          time: "20:00",
          people: 1,
          price: 300,
          status: "Confirmed",
          paymentStatus: "Paid",
        },
      ],
    },
  });
});

test("offers payment recovery for pending bookings but not cancellation for paid ones", async () => {
  render(
    <MemoryRouter>
      <Dashboard />
    </MemoryRouter>
  );

  const pendingCard = (await screen.findByRole("heading", { name: "Pending venue" })).closest("article");
  const paymentLink = within(pendingCard).getByRole("link", { name: "Complete payment" });
  expect(paymentLink).toHaveAttribute("href", "/pay?bookingId=pending-1");
  expect(within(pendingCard).getByRole("button", { name: "Cancel booking" })).toBeInTheDocument();

  const paidCard = screen.getByRole("heading", { name: "Paid venue" }).closest("article");
  expect(within(paidCard).queryByRole("button", { name: "Cancel booking" })).not.toBeInTheDocument();
});
