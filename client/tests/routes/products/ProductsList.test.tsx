import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ThemeProvider } from "../../../src/providers";
import { ProductsList } from "../../../src/routes/products/ProductsList";
import {
  deleteProduct,
  listProducts,
  updateProduct,
} from "../../../src/services/products";
import { buildProduct } from "../../helpers/products";

vi.mock("../../../src/services/products");

const renderProductsList = () =>
  render(
    <ThemeProvider>
      <MemoryRouter initialEntries={["/products"]}>
        <Routes>
          <Route path="/products" element={<ProductsList />} />
          <Route path="/products/new" element={<div>New product page</div>} />
          <Route
            path="/products/:id/edit"
            element={<div>Edit product page</div>}
          />
        </Routes>
      </MemoryRouter>
    </ThemeProvider>,
  );

describe("ProductsList", () => {
  beforeEach(() => {
    vi.mocked(listProducts).mockReset();
    vi.mocked(updateProduct).mockReset();
    vi.mocked(deleteProduct).mockReset();

    vi.mocked(listProducts).mockResolvedValue([
      buildProduct(),
      buildProduct({ id: "2", name: "Fideos", unit: "package" }),
    ]);
  });

  it("renders the products with their unit labels", async () => {
    renderProductsList();

    expect(await screen.findByText("Arroz")).toBeInTheDocument();
    expect(screen.getByText("Fideos")).toBeInTheDocument();
    expect(screen.getByText("Kilogramo")).toBeInTheDocument();
    expect(screen.getByText("Paquete")).toBeInTheDocument();
  });

  it("filters products by name with the search box", async () => {
    renderProductsList();

    await screen.findByText("Arroz");

    fireEvent.change(screen.getByPlaceholderText("Buscar por nombre"), {
      target: { value: "fid" },
    });

    expect(screen.queryByText("Arroz")).not.toBeInTheDocument();
    expect(screen.getByText("Fideos")).toBeInTheDocument();
  });

  it("sorts products by name when clicking the column header", async () => {
    vi.mocked(listProducts).mockResolvedValue([
      buildProduct({ id: "2", name: "Fideos", unit: "package" }),
      buildProduct(),
    ]);

    renderProductsList();

    await screen.findByText("Arroz");

    fireEvent.click(screen.getAllByText("Nombre")[0]);

    const rows = screen.getAllByRole("row");

    expect(rows[1]).toHaveTextContent("Arroz");
    expect(rows[2]).toHaveTextContent("Fideos");
  });

  it("navigates to the create page", async () => {
    renderProductsList();

    await screen.findByText("Arroz");
    fireEvent.click(screen.getByRole("button", { name: "Nuevo producto" }));

    expect(await screen.findByText("New product page")).toBeInTheDocument();
  });

  it("deactivates a product", async () => {
    vi.mocked(updateProduct).mockResolvedValue(
      buildProduct({ id: "2", name: "Fideos", unit: "package", active: false }),
    );

    renderProductsList();

    await screen.findByText("Arroz");
    fireEvent.click(screen.getAllByRole("button", { name: "Desactivar" })[1]);
    fireEvent.click(await screen.findByRole("button", { name: "Sí" }));

    await waitFor(() =>
      expect(updateProduct).toHaveBeenCalledWith("2", { active: false }),
    );
  });

  it("deletes a product", async () => {
    vi.mocked(deleteProduct).mockResolvedValue(undefined);

    renderProductsList();

    await screen.findByText("Arroz");
    fireEvent.click(screen.getAllByRole("button", { name: "Eliminar" })[1]);

    const popup = await screen.findByRole("tooltip");
    fireEvent.click(within(popup).getByRole("button", { name: "Eliminar" }));

    await waitFor(() => expect(deleteProduct).toHaveBeenCalledWith("2"));
    await waitFor(() =>
      expect(screen.queryByText("Fideos")).not.toBeInTheDocument(),
    );
  });
});
