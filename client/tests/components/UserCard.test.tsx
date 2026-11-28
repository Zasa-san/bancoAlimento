import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { UserCard } from "../../src/components/UserCard";
import { AuthProvider, ThemeProvider } from "../../src/providers";
import { logout, me } from "../../src/services";
import { buildUser } from "../helpers/users";

vi.mock("../../src/services/auth");

const renderUserCard = () =>
  render(
    <ThemeProvider>
      <AuthProvider>
        <MemoryRouter initialEntries={["/dashboard"]}>
          <Routes>
            <Route path="/dashboard" element={<UserCard />} />
            <Route path="/" element={<div>Login page</div>} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    </ThemeProvider>,
  );

describe("UserCard", () => {
  beforeEach(() => {
    vi.mocked(me).mockReset();
    vi.mocked(logout).mockReset();

    vi.mocked(me).mockResolvedValue(buildUser());
    vi.mocked(logout).mockResolvedValue(undefined);
  });

  it("shows the user name and role", async () => {
    renderUserCard();

    expect(await screen.findByText("Coordinator")).toBeInTheDocument();
    expect(screen.getByText("Coordinador")).toBeInTheDocument();
  });

  it("shows the volunteer role label", async () => {
    vi.mocked(me).mockResolvedValue(
      buildUser({ name: "Voluntario", role: "volunteer" }),
    );

    renderUserCard();

    expect(await screen.findAllByText("Voluntario")).toHaveLength(2);
  });

  it("logs out and navigates to the login page", async () => {
    renderUserCard();

    fireEvent.click(
      await screen.findByRole("button", { name: "Cerrar sesión" }),
    );

    await waitFor(() => expect(logout).toHaveBeenCalledTimes(1));
    expect(await screen.findByText("Login page")).toBeInTheDocument();
  });
});
