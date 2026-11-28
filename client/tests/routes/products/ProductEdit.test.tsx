import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ThemeProvider } from "../../../src/providers";
import { ProductEdit } from "../../../src/routes/products/ProductEdit";
import { ApiError } from "../../../src/services/errors";
import { getProduct, updateProduct } from "../../../src/services/products";
import { buildProduct } from "../../helpers/products";

vi.mock("../../../src/services/products");

const renderProductEdit = (path = "/products/1/edit") =>
  render(
    <ThemeProvider>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/products/:id/edit" element={<ProductEdit />} />
          <Route path="/products" element={<div>Products page</div>} />
        </Routes>
      </MemoryRouter>
    </ThemeProvider>,
  );

describe("ProductEdit", () => {
  beforeEach(() => {
    vi.mocked(getProduct).mockReset();
    vi.mocked(updateProduct).mockReset();

    vi.mocked(getProduct).mockResolvedValue(buildProduct());
    vi.mocked(updateProduct).mockResolvedValue(
      buildProduct({ name: "Arroz integral" }),
    );
  });

  it("loads the product and saves changes", async () => {
    renderProductEdit();

    expect(await screen.findByDisplayValue("Arroz")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Nombre"), {
      target: { value: "Arroz integral" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));

    await waitFor(() =>
      expect(updateProduct).toHaveBeenCalledWith("1", {
        name: "Arroz integral",
        unit: "kg",
        active: true,
      }),
    );
    expect(await screen.findByText("Products page")).toBeInTheDocument();
  });

  it("shows validation errors when the name is too short", async () => {
    renderProductEdit();

    await screen.findByDisplayValue("Arroz");

    fireEvent.change(screen.getByLabelText("Nombre"), {
      target: { value: "A" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));

    expect(
      await screen.findByText("El nombre debe tener al menos 2 caracteres"),
    ).toBeInTheDocument();
    expect(updateProduct).not.toHaveBeenCalled();
  });

  it("shows an error when the product cannot be loaded", async () => {
    vi.mocked(getProduct).mockRejectedValue(
      new ApiError(404, "PRODUCT_NOT_FOUND", "Product not found"),
    );

    renderProductEdit();

    expect(
      await screen.findByText("Producto no encontrado"),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Volver al listado" }),
    ).toBeInTheDocument();
  });
});
