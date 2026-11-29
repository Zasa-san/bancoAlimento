import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ThemeProvider } from "../../../src/providers";
import { StockIn } from "../../../src/routes/stock/StockIn";
import { createIngress } from "../../../src/services/movements";
import { listProducts } from "../../../src/services/products";
import { buildProduct } from "../../helpers/products";
import { buildMovement } from "../../helpers/stock";

vi.mock("../../../src/services/movements");
vi.mock("../../../src/services/products");

const renderStockIn = () =>
  render(
    <ThemeProvider>
      <MemoryRouter initialEntries={["/stock/in"]}>
        <Routes>
          <Route path="/stock/in" element={<StockIn />} />
          <Route path="/stock" element={<div>Stock page</div>} />
        </Routes>
      </MemoryRouter>
    </ThemeProvider>,
  );

describe("StockIn", () => {
  beforeEach(() => {
    vi.mocked(createIngress).mockReset();
    vi.mocked(listProducts).mockReset();

    vi.mocked(createIngress).mockResolvedValue(buildMovement());
    vi.mocked(listProducts).mockResolvedValue([
      buildProduct({ id: "1", name: "Arroz", unit: "kg" }),
    ]);
  });

  it("shows validation errors for an empty form", async () => {
    renderStockIn();

    const submit = screen.getByRole("button", {
      name: "Registrar ingreso",
    });

    await waitFor(() => expect(submit).toBeEnabled());
    fireEvent.click(submit);

    expect(
      await screen.findByText("Seleccioná una fecha de vencimiento"),
    ).toBeInTheDocument();
    expect(createIngress).not.toHaveBeenCalled();
  });

  it("registers an ingress and navigates back", async () => {
    renderStockIn();

    const submit = screen.getByRole("button", {
      name: "Registrar ingreso",
    });

    await waitFor(() => expect(submit).toBeEnabled());

    fireEvent.mouseDown(screen.getByLabelText("Producto"));
    fireEvent.click(await screen.findByText("Arroz (Kilogramo)"));

    fireEvent.change(screen.getByLabelText("Fecha de vencimiento"), {
      target: { value: "2027-01-15" },
    });

    fireEvent.click(submit);

    await waitFor(() =>
      expect(createIngress).toHaveBeenCalledWith({
        product: "1",
        quantity: 1,
        expiryDate: "2027-01-15",
        notes: "",
      }),
    );
    expect(await screen.findByText("Stock page")).toBeInTheDocument();
  });
});
