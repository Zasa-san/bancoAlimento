import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { AppMenu } from "../../src/components/AppMenu";
import { AuthProvider, ThemeProvider } from "../../src/providers";
import { me } from "../../src/services";
import { buildUser } from "../helpers/users";

vi.mock("../../src/services/auth");

const renderAppMenu = (path = "/dashboard", onNavigate?: () => void) =>
  render(
    <ThemeProvider>
      <AuthProvider>
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route
              path="*"
              element={
                <>
                  <AppMenu onNavigate={onNavigate} />
                  <div>Page content</div>
                </>
              }
            />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    </ThemeProvider>,
  );

describe("AppMenu", () => {
  beforeEach(() => {
    vi.mocked(me).mockReset();
    vi.mocked(me).mockResolvedValue(buildUser());
  });

  it("shows every item to a coordinator", async () => {
    renderAppMenu();

    expect(await screen.findByText("Dashboard")).toBeInTheDocument();
    expect(screen.getByText("Usuarios")).toBeInTheDocument();
    expect(screen.getByText("Productos")).toBeInTheDocument();
    expect(screen.getByText("Mi perfil")).toBeInTheDocument();
  });

  it("hides coordinator items from a volunteer", async () => {
    vi.mocked(me).mockResolvedValue(buildUser({ role: "volunteer" }));

    renderAppMenu();

    expect(await screen.findByText("Dashboard")).toBeInTheDocument();
    expect(screen.queryByText("Usuarios")).not.toBeInTheDocument();
    expect(screen.queryByText("Productos")).not.toBeInTheDocument();
    expect(screen.getByText("Mi perfil")).toBeInTheDocument();
  });

  it("selects the parent item on nested routes", async () => {
    renderAppMenu("/products/new");

    const item = (await screen.findByText("Productos")).closest("li");

    expect(item).toHaveClass("ant-menu-item-selected");
  });

  it("navigates and notifies on click", async () => {
    const onNavigate = vi.fn();

    renderAppMenu("/dashboard", onNavigate);

    fireEvent.click(await screen.findByText("Usuarios"));

    expect(onNavigate).toHaveBeenCalledTimes(1);
  });
});
