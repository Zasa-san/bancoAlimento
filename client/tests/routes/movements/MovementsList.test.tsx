import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ThemeProvider } from "../../../src/providers";
import { MovementsList } from "../../../src/routes/movements/MovementsList";
import { listMovements } from "../../../src/services/movements";
import { buildMovement, buildMovementList } from "../../helpers/stock";

vi.mock("../../../src/services/movements");

const renderMovementsList = () =>
  render(
    <ThemeProvider>
      <MemoryRouter initialEntries={["/movements"]}>
        <Routes>
          <Route path="/movements" element={<MovementsList />} />
        </Routes>
      </MemoryRouter>
    </ThemeProvider>,
  );

describe("MovementsList", () => {
  beforeEach(() => {
    vi.mocked(listMovements).mockReset();

    vi.mocked(listMovements).mockResolvedValue(
      buildMovementList({
        movements: [
          buildMovement(),
          buildMovement({
            id: "m2",
            type: "out",
            quantity: 2,
            reason: "loss",
          }),
        ],
        total: 2,
      }),
    );
  });

  it("renders the movements with type, reason and author", async () => {
    renderMovementsList();

    expect(await screen.findAllByText("Arroz")).toHaveLength(2);
    expect(screen.getByText("Ingreso")).toBeInTheDocument();
    expect(screen.getByText("Egreso")).toBeInTheDocument();
    expect(screen.getByText("Donación")).toBeInTheDocument();
    expect(screen.getByText("Salida")).toBeInTheDocument();
    expect(screen.getAllByText("admin@banco.org")).toHaveLength(2);
  });

  it("loads the history with the initial pagination", async () => {
    renderMovementsList();

    await screen.findAllByText("Arroz");

    expect(listMovements).toHaveBeenCalledWith(
      expect.objectContaining({
        page: 1,
        pageSize: 10,
        search: "",
        type: undefined,
        sortDir: "desc",
      }),
    );
  });
});
