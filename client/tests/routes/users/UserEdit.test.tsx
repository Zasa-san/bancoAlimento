import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { AuthProvider, ThemeProvider } from "../../../src/providers";
import { UserEdit } from "../../../src/routes/users/UserEdit";
import { me } from "../../../src/services";
import { getUser, updateUser } from "../../../src/services/users";
import { buildUser } from "../../helpers/users";

vi.mock("../../../src/services/auth");
vi.mock("../../../src/services/users");

const renderUserEdit = (path = "/users/1/edit") =>
  render(
    <ThemeProvider>
      <AuthProvider>
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route path="/users/:id/edit" element={<UserEdit />} />
            <Route path="/users" element={<div>Users page</div>} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    </ThemeProvider>,
  );

describe("UserEdit", () => {
  beforeEach(() => {
    vi.mocked(me).mockReset();
    vi.mocked(getUser).mockReset();
    vi.mocked(updateUser).mockReset();

    vi.mocked(me).mockResolvedValue(buildUser());
    vi.mocked(getUser).mockResolvedValue(buildUser());
    vi.mocked(updateUser).mockResolvedValue(
      buildUser({ name: "Coordinador actualizado" }),
    );
  });

  it("shows the email as read-only", async () => {
    renderUserEdit();

    const email = await screen.findByLabelText("Email");

    expect(email).toBeDisabled();
    expect(
      screen.getByText("El email no se puede modificar."),
    ).toBeInTheDocument();
  });

  it("changes the password from the same edit form", async () => {
    renderUserEdit();

    await screen.findByDisplayValue("Coordinator");

    fireEvent.change(screen.getByLabelText("Contraseña actual"), {
      target: { value: "secret123" },
    });
    fireEvent.change(screen.getByLabelText("Nueva contraseña"), {
      target: { value: "newsecret123" },
    });
    fireEvent.change(screen.getByLabelText("Confirmar nueva contraseña"), {
      target: { value: "newsecret123" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));

    await waitFor(() =>
      expect(updateUser).toHaveBeenCalledWith("1", {
        name: "Coordinator",
        phone: null,
        role: "coordinator",
        active: true,
        password: "newsecret123",
        currentPassword: "secret123",
      }),
    );
  });

  it("changes another user's password without asking for the current one", async () => {
    vi.mocked(getUser).mockResolvedValue(
      buildUser({
        id: "2",
        name: "Voluntario",
        email: "vol@banco.org",
        role: "volunteer",
      }),
    );

    renderUserEdit("/users/2/edit");

    await screen.findByDisplayValue("Voluntario");
    expect(
      screen.queryByLabelText("Contraseña actual"),
    ).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Nueva contraseña"), {
      target: { value: "newsecret123" },
    });
    fireEvent.change(screen.getByLabelText("Confirmar nueva contraseña"), {
      target: { value: "newsecret123" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));

    await waitFor(() =>
      expect(updateUser).toHaveBeenCalledWith("2", {
        name: "Voluntario",
        phone: null,
        role: "volunteer",
        active: true,
        password: "newsecret123",
      }),
    );
  });

  it("loads the user and saves changes", async () => {
    renderUserEdit();

    expect(await screen.findByDisplayValue("Coordinator")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Nombre"), {
      target: { value: "Coordinador actualizado" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));

    await waitFor(() =>
      expect(updateUser).toHaveBeenCalledWith("1", {
        name: "Coordinador actualizado",
        phone: null,
        role: "coordinator",
        active: true,
      }),
    );
    expect(await screen.findByText("Users page")).toBeInTheDocument();
  });
});
