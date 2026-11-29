import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { AuthProvider, ThemeProvider } from "../../../src/providers";
import { StockList } from "../../../src/routes/stock/StockList";
import { me } from "../../../src/services";
import { listStock } from "../../../src/services/stock";
import { buildStockList, buildStockLot } from "../../helpers/stock";
import { buildUser } from "../../helpers/users";

vi.mock("../../../src/services/auth");
vi.mock("../../../src/services/stock");

const renderStockList = () =>
  render(
    <ThemeProvider>
      <AuthProvider>
        <MemoryRouter initialEntries={["/stock"]}>
          <Routes>
            <Route path="/stock" element={<StockList />} />
            <Route path="/stock/in" element={<div>Ingreso page</div>} />
            <Route path="/stock/out" element={<div>Egreso page</div>} />
            <Route path="/stock/:productId" element={<div>Detail page</div>} />
            <Route path="/movements" element={<div>Movements page</div>} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    </ThemeProvider>,
  );

describe("StockList", () => {
  beforeEach(() => {
    vi.mocked(me).mockReset();
    vi.mocked(listStock).mockReset();

    vi.mocked(me).mockResolvedValue(buildUser());
    vi.mocked(listStock).mockResolvedValue(
      buildStockList({
        lots: [
          buildStockLot(),
          buildStockLot({
            product: { id: "2", name: "Fideos", unit: "package", active: true },
            expiryMonth: "2026-10",
            quantity: 4,
            status: "expired",
          }),
        ],
        total: 2,
      }),
    );
  });

  it("renders the lots with status and unit labels", async () => {
    renderStockList();

    expect(await screen.findByText("Arroz")).toBeInTheDocument();
    expect(screen.getByText("Fideos")).toBeInTheDocument();
    expect(screen.getByText("Próximo a vencer")).toBeInTheDocument();
    expect(screen.getByText("Vencido")).toBeInTheDocument();
    expect(screen.getByText("Kilogramo")).toBeInTheDocument();
    expect(screen.getByText("Paquete")).toBeInTheDocument();
  });

  it("shows the egress actions to a coordinator", async () => {
    renderStockList();

    await screen.findByText("Arroz");

    expect(
      screen.getByRole("button", { name: "Egresar stock" }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "Egresar" })).toHaveLength(2);
  });

  it("hides the egress actions from a volunteer", async () => {
    vi.mocked(me).mockResolvedValue(buildUser({ role: "volunteer" }));

    renderStockList();

    await screen.findByText("Arroz");

    expect(
      screen.queryByRole("button", { name: "Egresar stock" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Egresar" }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Ingresar stock" }),
    ).toBeInTheDocument();
  });

  it("cycles the expiry sort without leaving the table loading", async () => {
    renderStockList();

    await screen.findByText("Arroz");

    fireEvent.click(screen.getByRole("columnheader", { name: /Vencimiento/ }));
    await waitFor(() =>
      expect(listStock).toHaveBeenLastCalledWith(
        expect.objectContaining({ sortBy: "expiryMonth", sortDir: "desc" }),
      ),
    );

    fireEvent.click(screen.getByRole("columnheader", { name: /Vencimiento/ }));
    await waitFor(() =>
      expect(listStock).toHaveBeenLastCalledWith(
        expect.objectContaining({ sortBy: "expiryMonth", sortDir: "asc" }),
      ),
    );

    fireEvent.click(screen.getByRole("columnheader", { name: /Vencimiento/ }));
    await waitFor(() =>
      expect(listStock).toHaveBeenLastCalledWith(
        expect.objectContaining({ sortBy: "expiryMonth", sortDir: "desc" }),
      ),
    );
  });

  it("navigates to the ingress form", async () => {
    renderStockList();

    await screen.findByText("Arroz");
    fireEvent.click(screen.getByRole("button", { name: "Ingresar stock" }));

    expect(await screen.findByText("Ingreso page")).toBeInTheDocument();
  });
});
