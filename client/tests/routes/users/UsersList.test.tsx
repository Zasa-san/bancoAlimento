import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ThemeProvider } from "../../../src/providers";
import { AuthProvider } from "../../../src/providers";
import { UsersList } from "../../../src/routes/users/UsersList";
import { me } from "../../../src/services";
import { listUsers, updateUser } from "../../../src/services/users";
import { buildUser } from "../../helpers/users";

vi.mock("../../../src/services/auth");
vi.mock("../../../src/services/users");

const renderUsersList = () =>
  render(
    <ThemeProvider>
      <AuthProvider>
        <MemoryRouter initialEntries={["/users"]}>
          <Routes>
            <Route path="/users" element={<UsersList />} />
            <Route path="/users/new" element={<div>New user page</div>} />
            <Route path="/users/:id/edit" element={<div>Edit user page</div>} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    </ThemeProvider>,
  );

describe("UsersList", () => {
  beforeEach(() => {
    vi.mocked(me).mockReset();
    vi.mocked(listUsers).mockReset();
    vi.mocked(updateUser).mockReset();

    vi.mocked(me).mockResolvedValue(buildUser());
    vi.mocked(listUsers).mockResolvedValue([
      buildUser(),
      buildUser({
        id: "2",
        name: "Voluntario",
        email: "vol@banco.org",
        role: "volunteer",
      }),
    ]);
  });

  it("renders the users and hides self actions", async () => {
    renderUsersList();

    expect(await screen.findByText("Coordinator (vos)")).toBeInTheDocument();
    expect(screen.getByText("vol@banco.org")).toBeInTheDocument();
    expect(screen.getAllByText("Eliminar")).toHaveLength(1);
    expect(screen.getAllByText("Desactivar")).toHaveLength(1);
  });

  it("navigates to the create page", async () => {
    renderUsersList();

    await screen.findByText("Coordinator (vos)");
    fireEvent.click(screen.getByRole("button", { name: "Nuevo usuario" }));

    expect(await screen.findByText("New user page")).toBeInTheDocument();
  });

  it("deactivates another user", async () => {
    vi.mocked(updateUser).mockResolvedValue(
      buildUser({
        id: "2",
        name: "Voluntario",
        email: "vol@banco.org",
        role: "volunteer",
        active: false,
      }),
    );

    renderUsersList();

    await screen.findByText("Coordinator (vos)");
    fireEvent.click(screen.getByRole("button", { name: "Desactivar" }));
    fireEvent.click(await screen.findByRole("button", { name: "Sí" }));

    await waitFor(() =>
      expect(updateUser).toHaveBeenCalledWith("2", { active: false }),
    );
  });
});
