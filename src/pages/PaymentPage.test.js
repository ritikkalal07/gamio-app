import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import API from "../api/axios";
import PaymentPage from "./PaymentPage";

jest.mock("../api/axios", () => ({
  __esModule: true,
  default: { get: jest.fn(), post: jest.fn() },
}));

const originalPayPal = window.paypal;
const originalClientId = process.env.REACT_APP_PAYPAL_CLIENT_ID;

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
  if (originalClientId === undefined) delete process.env.REACT_APP_PAYPAL_CLIENT_ID;
  else process.env.REACT_APP_PAYPAL_CLIENT_ID = originalClientId;
  document.querySelectorAll('script[data-gamio-paypal-sdk="true"]').forEach((script) => script.remove());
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
  await waitFor(() => expect(window.paypal.Buttons).toHaveBeenCalled());
});

test("shows a clear message when PayPal is not configured", async () => {
  delete window.paypal;
  delete process.env.REACT_APP_PAYPAL_CLIENT_ID;

  render(
    <MemoryRouter initialEntries={[{
      pathname: "/pay",
      state: {
        bookingData: {
          _id: "booking-2",
          venueName: "Football Turf",
          date: "2099-12-30",
          time: "19:00",
          price: 500,
          status: "Pending",
        },
      },
    }]}>
      <Routes>
        <Route path="/pay" element={<PaymentPage />} />
      </Routes>
    </MemoryRouter>
  );

  expect(await screen.findByRole("alert")).toHaveTextContent(
    "Online payments are not configured. Contact support to complete your booking."
  );
  expect(document.querySelector('script[data-gamio-paypal-sdk="true"]')).toBeNull();
});

test("retries loading PayPal after the SDK script fails", async () => {
  delete window.paypal;
  process.env.REACT_APP_PAYPAL_CLIENT_ID = "test-client-id";

  render(
    <MemoryRouter initialEntries={[{
      pathname: "/pay",
      state: {
        bookingData: {
          _id: "booking-3",
          venueName: "Football Turf",
          date: "2099-12-30",
          time: "19:00",
          price: 500,
          status: "Pending",
        },
      },
    }]}>
      <Routes>
        <Route path="/pay" element={<PaymentPage />} />
      </Routes>
    </MemoryRouter>
  );

  const script = document.querySelector('script[data-gamio-paypal-sdk="true"]');
  expect(script.src).toContain("client-id=test-client-id");
  fireEvent.error(script);
  expect(await screen.findByRole("alert")).toHaveTextContent(
    "PayPal could not be loaded. Check your connection and try again."
  );
  fireEvent.click(screen.getByRole("button", { name: "Try loading PayPal again" }));
  expect(await screen.findByRole("status")).toHaveTextContent("Loading secure checkout...");
});

test("shows the backend reason when PayPal order creation fails", async () => {
  API.post.mockRejectedValue({
    message: "Request failed",
    response: { data: { message: "Online payments are not configured. Contact support." } },
  });

  render(
    <MemoryRouter initialEntries={[{
      pathname: "/pay",
      state: {
        bookingData: {
          _id: "booking-4",
          venueName: "Football Turf",
          date: "2099-12-30",
          time: "19:00",
          price: 500,
          status: "Pending",
        },
      },
    }]}>
      <Routes>
        <Route path="/pay" element={<PaymentPage />} />
      </Routes>
    </MemoryRouter>
  );

  await waitFor(() => expect(window.paypal.Buttons).toHaveBeenCalled());
  const buttons = window.paypal.Buttons.mock.calls[0][0];
  await act(async () => {
    await expect(buttons.createOrder()).rejects.toBeDefined();
    buttons.onError(new Error("PayPal order creation failed."));
  });

  expect(await screen.findByRole("alert")).toHaveTextContent(
    "Online payments are not configured. Contact support."
  );
});
