import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { describe, expect, it, vi } from "vitest";

import { AppLayout } from "../../src/components";
import { AuthProvider, ThemeProvider } from "../../src/providers";
import { me } from "../../src/services";
import { buildUser } from "../helpers/users";

vi.mock("../../src/services/auth");

const renderLayout = () =>
  render(
    <ThemeProvider>
      <AuthProvider>
        <MemoryRouter initialEntries={["/dashboard"]}>
          <Routes>
            <Route element={<AppLayout />}>
              <Route path="/dashboard" element={<div>Dashboard content</div>} />
              <Route path="/users" element={<div>Users content</div>} />
              <Route path="/profile" element={<div>Profile content</div>} />
            </Route>
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    </ThemeProvider>,
  );

const openNavigation = () =>
  fireEvent.click(screen.getByRole("button", { name: "Menú" }));

describe("AppLayout", () => {
  it("shows the users menu to a coordinator", async () => {
    vi.mocked(me).mockResolvedValue(buildUser());

    renderLayout();

    expect(await screen.findByText("Banco de Alimentos")).toBeInTheDocument();
    expect(screen.getByText("Dashboard content")).toBeInTheDocument();

    openNavigation();

    expect(await screen.findByText("Usuarios")).toBeInTheDocument();
    expect(screen.getByText("Coordinator")).toBeInTheDocument();
    expect(screen.getByText("Coordinador")).toBeInTheDocument();

    fireEvent.click(screen.getByText("Usuarios"));

    expect(await screen.findByText("Users content")).toBeInTheDocument();
  });

  it("hides the users menu from a volunteer", async () => {
    vi.mocked(me).mockResolvedValue(
      buildUser({
        name: "Voluntario",
        email: "vol@banco.org",
        role: "volunteer",
      }),
    );

    renderLayout();

    expect(await screen.findByText("Banco de Alimentos")).toBeInTheDocument();
    expect(screen.getByText("Dashboard content")).toBeInTheDocument();

    openNavigation();

    expect(screen.queryByText("Usuarios")).not.toBeInTheDocument();
    expect(screen.getAllByText("Voluntario")).toHaveLength(2);
  });
});
