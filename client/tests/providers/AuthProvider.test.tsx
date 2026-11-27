import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { AuthProvider, useAuth } from "../../src/providers";
import { me } from "../../src/services";
import { buildUser } from "../helpers/users";

vi.mock("../../src/services/auth");

const Consumer = () => {
  const { user, syncUser } = useAuth();

  return (
    <div>
      <span>{user?.name}</span>
      <button
        type="button"
        onClick={() => syncUser(buildUser({ name: "Nombre nuevo" }))}
      >
        Sincronizar
      </button>
    </div>
  );
};

describe("AuthProvider", () => {
  it("updates the user without fetching it again", async () => {
    vi.mocked(me).mockResolvedValue(buildUser());

    render(
      <AuthProvider>
        <Consumer />
      </AuthProvider>,
    );

    expect(await screen.findByText("Coordinator")).toBeInTheDocument();
    expect(me).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: "Sincronizar" }));

    expect(screen.getByText("Nombre nuevo")).toBeInTheDocument();
    expect(me).toHaveBeenCalledTimes(1);
  });
});
