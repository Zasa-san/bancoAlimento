import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ThemeProvider } from "../../../src/providers";
import { ProductCreate } from "../../../src/routes/products/ProductCreate";
import { ApiError } from "../../../src/services/errors";
import { createProduct } from "../../../src/services/products";
import { buildProduct } from "../../helpers/products";

vi.mock("../../../src/services/products");

const renderProductCreate = () =>
  render(
    <ThemeProvider>
      <MemoryRouter initialEntries={["/products/new"]}>
        <Routes>
          <Route path="/products/new" element={<ProductCreate />} />
          <Route path="/products" element={<div>Products page</div>} />
        </Routes>
      </MemoryRouter>
    </ThemeProvider>,
  );

describe("ProductCreate", () => {
  beforeEach(() => {
    vi.mocked(createProduct).mockReset();
    vi.mocked(createProduct).mockResolvedValue(
      buildProduct({ id: "2", name: "Lata de tomate", unit: "unit" }),
    );
  });

  it("shows validation errors for an empty form", async () => {
    renderProductCreate();

    fireEvent.click(screen.getByRole("button", { name: "Crear" }));

    expect(
      await screen.findByText("El nombre debe tener al menos 2 caracteres"),
    ).toBeInTheDocument();
    expect(createProduct).not.toHaveBeenCalled();
  });

  it("creates a product and navigates back to the list", async () => {
    renderProductCreate();

    fireEvent.change(screen.getByLabelText("Nombre"), {
      target: { value: "Lata de tomate" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Crear" }));

    await waitFor(() =>
      expect(createProduct).toHaveBeenCalledWith({
        name: "Lata de tomate",
        unit: "unit",
        active: true,
      }),
    );
    expect(await screen.findByText("Products page")).toBeInTheDocument();
  });

  it("shows the translated error when the name is already in use", async () => {
    vi.mocked(createProduct).mockRejectedValue(
      new ApiError(409, "PRODUCT_NAME_IN_USE", "Product name already in use"),
    );

    renderProductCreate();

    fireEvent.change(screen.getByLabelText("Nombre"), {
      target: { value: "Arroz" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Crear" }));

    expect(
      await screen.findByText("Ya existe un producto con ese nombre"),
    ).toBeInTheDocument();
  });
});
