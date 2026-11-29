import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { AuthProvider, ThemeProvider } from "../../../src/providers";
import { StockDetail } from "../../../src/routes/stock/StockDetail";
import { me } from "../../../src/services";
import { getStock } from "../../../src/services/stock";
import { buildProductStock } from "../../helpers/stock";
import { buildUser } from "../../helpers/users";

vi.mock("../../../src/services/auth");
vi.mock("../../../src/services/stock");

const renderStockDetail = () =>
  render(
    <ThemeProvider>
      <AuthProvider>
        <MemoryRouter initialEntries={["/stock/1"]}>
          <Routes>
            <Route path="/stock/:productId" element={<StockDetail />} />
            <Route path="/stock" element={<div>Stock page</div>} />
            <Route path="/stock/out" element={<div>Egress page</div>} />
            <Route path="/movements" element={<div>Movements page</div>} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    </ThemeProvider>,
  );

describe("StockDetail", () => {
  beforeEach(() => {
    vi.mocked(me).mockReset();
    vi.mocked(getStock).mockReset();

    vi.mocked(me).mockResolvedValue(buildUser());
    vi.mocked(getStock).mockResolvedValue(buildProductStock());
  });

  it("renders the product, summary and lots", async () => {
    renderStockDetail();

    expect(await screen.findByText("Arroz")).toBeInTheDocument();
    expect(screen.getAllByText("12/2026")).toHaveLength(2);
    expect(screen.getAllByText("Próximo a vencer")).toHaveLength(2);
    expect(screen.getByText("Disponible")).toBeInTheDocument();
  });

  it("shows the egress action to a coordinator", async () => {
    renderStockDetail();

    await screen.findByText("Arroz");

    expect(screen.getByRole("button", { name: "Egresar" })).toBeInTheDocument();
  });

  it("hides the egress action from a volunteer", async () => {
    vi.mocked(me).mockResolvedValue(buildUser({ role: "volunteer" }));

    renderStockDetail();

    await screen.findByText("Arroz");

    expect(
      screen.queryByRole("button", { name: "Egresar" }),
    ).not.toBeInTheDocument();
  });
});
