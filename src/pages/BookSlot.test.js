import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import API from "../api/axios";
import { useApi } from "../hooks/useApi";
import BookSlot from "./BookSlot";
import Login from "./Login";

jest.mock("../api/axios", () => ({
  __esModule: true,
  default: { get: jest.fn(), post: jest.fn() },
}));

jest.mock("../hooks/useApi", () => ({
  useApi: jest.fn(),
}));

beforeEach(() => {
  localStorage.clear();
  jest.clearAllMocks();
  useApi.mockReturnValue({
    data: { name: "Demo venue", city: "Ahmedabad", players: 8 },
    error: null,
    loading: false,
    reload: jest.fn(),
  });
  API.get.mockResolvedValue({
    data: {
      success: true,
      slots: [{ _id: "slot-1", startTime: "19:00", price: 500, isBooked: false }],
    },
  });
});

test("returns a signed-out player to the chosen slot after login", async () => {
  API.post.mockResolvedValue({
    data: {
      token: "player-token",
      user: { name: "Player", email: "player@example.com", user_type: "user" },
    },
  });

  render(
    <MemoryRouter initialEntries={["/book/venue-1?date=2026-12-05"]}>
      <Routes>
        <Route path="/book/:id" element={<BookSlot />} />
        <Route path="/login" element={<Login />} />
      </Routes>
    </MemoryRouter>
  );

  fireEvent.click(await screen.findByRole("button", { name: /19:00/i }));
  expect(await screen.findByRole("heading", { name: "Sign in" })).toBeInTheDocument();

  fireEvent.change(screen.getByLabelText("Email"), { target: { value: "player@example.com" } });
  fireEvent.change(screen.getByLabelText("Password"), { target: { value: "password" } });
  fireEvent.click(screen.getByRole("button", { name: /sign in/i }));

  expect(await screen.findByRole("button", { name: /continue to payment/i })).toBeInTheDocument();
  await waitFor(() => expect(API.get).toHaveBeenCalledWith(
    "/slots/venue-1",
    expect.objectContaining({ params: { date: "2026-12-05" } })
  ));
  expect(screen.getByRole("button", { name: /19:00/i })).toHaveAttribute("aria-pressed", "true");
  expect(localStorage.getItem("token")).toBe("player-token");
});

test("preselects a linked time for a signed-in player and clears it when the date changes", async () => {
  localStorage.setItem("token", "player-token");

  render(
    <MemoryRouter initialEntries={["/book/venue-1?date=2026-12-05&start=19%3A00"]}>
      <Routes>
        <Route path="/book/:id" element={<BookSlot />} />
      </Routes>
    </MemoryRouter>
  );

  const slot = await screen.findByRole("button", { name: /19:00/i });
  expect(slot).toHaveAttribute("aria-pressed", "true");

  fireEvent.change(screen.getByLabelText("Booking date"), { target: { value: "2026-12-06" } });

  await waitFor(() => expect(API.get).toHaveBeenLastCalledWith(
    "/slots/venue-1",
    expect.objectContaining({ params: { date: "2026-12-06" } })
  ));
  expect(await screen.findByRole("button", { name: /19:00/i })).toHaveAttribute("aria-pressed", "false");
});
