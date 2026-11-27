import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { AuthProvider, ThemeProvider } from "../../../src/providers";
import { Profile } from "../../../src/routes/profile/Profile";
import { me } from "../../../src/services";
import { changePassword, updateMe } from "../../../src/services/users";
import { buildUser } from "../../helpers/users";

vi.mock("../../../src/services/auth");
vi.mock("../../../src/services/users");

const renderProfile = () =>
  render(
    <ThemeProvider>
      <AuthProvider>
        <MemoryRouter>
          <Profile />
        </MemoryRouter>
      </AuthProvider>
    </ThemeProvider>,
  );

describe("Profile", () => {
  beforeEach(() => {
    vi.mocked(me).mockReset();
    vi.mocked(updateMe).mockReset();
    vi.mocked(changePassword).mockReset();

    vi.mocked(me).mockResolvedValue(buildUser());
    vi.mocked(updateMe).mockResolvedValue(buildUser());
    vi.mocked(changePassword).mockResolvedValue();
  });

  it("shows the read-only email and updates personal data", async () => {
    renderProfile();

    expect(await screen.findByDisplayValue("Coordinator")).toBeInTheDocument();
    expect(screen.queryByLabelText("Email")).not.toBeInTheDocument();
    expect(screen.getByText("admin@banco.org")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Nombre"), {
      target: { value: "Nuevo nombre" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));

    await waitFor(() =>
      expect(updateMe).toHaveBeenCalledWith({
        name: "Nuevo nombre",
        phone: null,
      }),
    );
  });

  it("validates that the new passwords match", async () => {
    renderProfile();

    await screen.findByDisplayValue("Coordinator");

    fireEvent.change(screen.getByLabelText("Contraseña actual"), {
      target: { value: "secret123" },
    });
    fireEvent.change(screen.getByLabelText("Nueva contraseña"), {
      target: { value: "newsecret123" },
    });
    fireEvent.change(screen.getByLabelText("Confirmar nueva contraseña"), {
      target: { value: "different123" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Cambiar contraseña" }));

    expect(
      await screen.findByText("Las contraseñas no coinciden"),
    ).toBeInTheDocument();
    expect(changePassword).not.toHaveBeenCalled();
  });
});
