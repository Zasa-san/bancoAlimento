import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ThemeProvider } from "../../../src/providers";
import { StockOut } from "../../../src/routes/stock/StockOut";
import { createEgress } from "../../../src/services/movements";
import { listProducts } from "../../../src/services/products";
import { getStock } from "../../../src/services/stock";
import { buildProduct } from "../../helpers/products";
import { buildMovement, buildProductStock } from "../../helpers/stock";

vi.mock("../../../src/services/movements");
vi.mock("../../../src/services/products");
vi.mock("../../../src/services/stock");

const renderStockOut = (path = "/stock/out") =>
  render(
    <ThemeProvider>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/stock/out" element={<StockOut />} />
          <Route path="/stock" element={<div>Stock page</div>} />
        </Routes>
      </MemoryRouter>
    </ThemeProvider>,
  );

describe("StockOut", () => {
  beforeEach(() => {
    vi.mocked(createEgress).mockReset();
    vi.mocked(listProducts).mockReset();
    vi.mocked(getStock).mockReset();

    vi.mocked(createEgress).mockResolvedValue(
      buildMovement({ type: "out", reason: "loss" }),
    );
    vi.mocked(listProducts).mockResolvedValue([
      buildProduct({ id: "1", name: "Arroz", unit: "kg" }),
    ]);
    vi.mocked(getStock).mockResolvedValue(buildProductStock());
  });

  it("loads the product lots and registers an egress", async () => {
    renderStockOut("/stock/out?productId=1&expiryMonth=2026-12");

    expect(
      await screen.findByText("12/2026 · 10 Kilogramo"),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Registrar egreso" }));

    await waitFor(() =>
      expect(createEgress).toHaveBeenCalledWith({
        product: "1",
        quantity: 1,
        expiryDate: "2026-12-01",
        reason: "loss",
        notes: "",
      }),
    );
    expect(await screen.findByText("Stock page")).toBeInTheDocument();
  });

  it("shows a message when the product has no stock", async () => {
    vi.mocked(getStock).mockResolvedValue(
      buildProductStock({
        lots: [],
        summary: {
          total: 0,
          available: 0,
          expired: 0,
          soon: 0,
          nextExpiryMonth: null,
        },
      }),
    );

    renderStockOut("/stock/out?productId=1");

    expect(
      await screen.findByText("No hay stock disponible para este producto."),
    ).toBeInTheDocument();
  });
});
