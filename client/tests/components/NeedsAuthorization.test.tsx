import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { isAuthorized, NeedsAuthorization } from "../../src/components";
import { AuthProvider } from "../../src/providers";
import { me } from "../../src/services";
import { buildUser } from "../helpers/users";

vi.mock("../../src/services/auth");

const renderNeedsAuthorization = (
  roles?: ("coordinator" | "volunteer")[],
  fallback = "Sin permiso",
) =>
  render(
    <AuthProvider>
      <NeedsAuthorization roles={roles} fallback={fallback}>
        <div>Contenido protegido</div>
      </NeedsAuthorization>
    </AuthProvider>,
  );

describe("isAuthorized", () => {
  it("returns false without a user", () => {
    expect(isAuthorized(null)).toBe(false);
  });

  it("accepts any authenticated user without roles", () => {
    expect(isAuthorized(buildUser({ role: "volunteer" }))).toBe(true);
  });

  it("checks the allowed roles", () => {
    expect(isAuthorized(buildUser(), ["coordinator"])).toBe(true);
    expect(
      isAuthorized(buildUser({ role: "volunteer" }), ["coordinator"]),
    ).toBe(false);
  });
});

describe("NeedsAuthorization", () => {
  beforeEach(() => {
    vi.mocked(me).mockReset();
  });

  it("renders content for an authenticated user without roles", async () => {
    vi.mocked(me).mockResolvedValue(
      buildUser({ role: "volunteer", email: "vol@banco.org" }),
    );

    renderNeedsAuthorization();

    expect(await screen.findByText("Contenido protegido")).toBeInTheDocument();
  });

  it("renders content for an allowed role", async () => {
    vi.mocked(me).mockResolvedValue(buildUser());

    renderNeedsAuthorization(["coordinator"]);

    expect(await screen.findByText("Contenido protegido")).toBeInTheDocument();
  });

  it("renders the fallback for a disallowed role", async () => {
    vi.mocked(me).mockResolvedValue(
      buildUser({ role: "volunteer", email: "vol@banco.org" }),
    );

    renderNeedsAuthorization(["coordinator"]);

    expect(await screen.findByText("Sin permiso")).toBeInTheDocument();
    expect(screen.queryByText("Contenido protegido")).not.toBeInTheDocument();
  });

  it("renders the fallback without a session", async () => {
    vi.mocked(me).mockRejectedValue(new Error("no session"));

    renderNeedsAuthorization();

    expect(await screen.findByText("Sin permiso")).toBeInTheDocument();
    expect(screen.queryByText("Contenido protegido")).not.toBeInTheDocument();
  });
});
