import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ThemeProvider } from "../../../src/providers";
import { UserCreate } from "../../../src/routes/users/UserCreate";
import { createUser } from "../../../src/services/users";
import { buildUser } from "../../helpers/users";

vi.mock("../../../src/services/users");

const renderUserCreate = () =>
  render(
    <ThemeProvider>
      <MemoryRouter initialEntries={["/users/new"]}>
        <Routes>
          <Route path="/users/new" element={<UserCreate />} />
          <Route path="/users" element={<div>Users page</div>} />
        </Routes>
      </MemoryRouter>
    </ThemeProvider>,
  );

const fillForm = () => {
  fireEvent.change(screen.getByLabelText("Nombre"), {
    target: { value: "Nuevo voluntario" },
  });
  fireEvent.change(screen.getByLabelText("Email"), {
    target: { value: "nuevo@banco.org" },
  });
  fireEvent.change(screen.getByLabelText("Contraseña"), {
    target: { value: "secret123" },
  });
  fireEvent.change(screen.getByLabelText("Confirmar contraseña"), {
    target: { value: "secret123" },
  });
};

describe("UserCreate", () => {
  beforeEach(() => {
    vi.mocked(createUser).mockReset();
    vi.mocked(createUser).mockResolvedValue(
      buildUser({
        id: "2",
        name: "Nuevo voluntario",
        email: "nuevo@banco.org",
        role: "volunteer",
      }),
    );
  });

  it("shows validation errors for an empty form", async () => {
    renderUserCreate();

    fireEvent.click(screen.getByRole("button", { name: "Crear" }));

    expect(
      await screen.findByText("El nombre debe tener al menos 2 caracteres"),
    ).toBeInTheDocument();
    expect(screen.getByText("Ingresá un email válido")).toBeInTheDocument();
    expect(
      screen.getByText("La contraseña debe tener al menos 8 caracteres"),
    ).toBeInTheDocument();
  });

  it("creates a user and navigates back to the list", async () => {
    renderUserCreate();
    fillForm();

    fireEvent.click(screen.getByRole("button", { name: "Crear" }));

    await waitFor(() =>
      expect(createUser).toHaveBeenCalledWith({
        name: "Nuevo voluntario",
        email: "nuevo@banco.org",
        password: "secret123",
        role: "volunteer",
        phone: null,
        active: true,
      }),
    );
    expect(await screen.findByText("Users page")).toBeInTheDocument();
  });

  it("shows an error when passwords do not match", async () => {
    renderUserCreate();
    fillForm();
    fireEvent.change(screen.getByLabelText("Confirmar contraseña"), {
      target: { value: "different123" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Crear" }));

    expect(
      await screen.findByText("Las contraseñas no coinciden"),
    ).toBeInTheDocument();
    expect(createUser).not.toHaveBeenCalled();
  });
});
