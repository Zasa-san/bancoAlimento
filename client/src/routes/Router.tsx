import {
  createBrowserRouter,
  createRoutesFromElements,
  Route,
} from "react-router";

import { AppLayout } from "../components";
import { Dashboard } from "./dashboard";
import { Login } from "./login";
import { MovementsList } from "./movements";
import { ProductCreate, ProductEdit, ProductsList } from "./products";
import { Profile } from "./profile";
import { ProtectedRoute } from "./ProtectedRoute";
import { StockDetail, StockIn, StockList, StockOut } from "./stock";
import { UserCreate, UserEdit, UsersList } from "./users";

const Router = createBrowserRouter(
  createRoutesFromElements(
    <Route element={<AppLayout />}>
      <Route path="/" element={<Login />} />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/users"
        element={
          <ProtectedRoute roles={["coordinator"]}>
            <UsersList />
          </ProtectedRoute>
        }
      />
      <Route
        path="/users/new"
        element={
          <ProtectedRoute roles={["coordinator"]}>
            <UserCreate />
          </ProtectedRoute>
        }
      />
      <Route
        path="/users/:id/edit"
        element={
          <ProtectedRoute roles={["coordinator"]}>
            <UserEdit />
          </ProtectedRoute>
        }
      />
      <Route
        path="/products"
        element={
          <ProtectedRoute roles={["coordinator"]}>
            <ProductsList />
          </ProtectedRoute>
        }
      />
      <Route
        path="/products/new"
        element={
          <ProtectedRoute roles={["coordinator"]}>
            <ProductCreate />
          </ProtectedRoute>
        }
      />
      <Route
        path="/products/:id/edit"
        element={
          <ProtectedRoute roles={["coordinator"]}>
            <ProductEdit />
          </ProtectedRoute>
        }
      />
      <Route
        path="/stock"
        element={
          <ProtectedRoute>
            <StockList />
          </ProtectedRoute>
        }
      />
      <Route
        path="/stock/in"
        element={
          <ProtectedRoute>
            <StockIn />
          </ProtectedRoute>
        }
      />
      <Route
        path="/stock/out"
        element={
          <ProtectedRoute roles={["coordinator"]}>
            <StockOut />
          </ProtectedRoute>
        }
      />
      <Route
        path="/stock/:productId"
        element={
          <ProtectedRoute>
            <StockDetail />
          </ProtectedRoute>
        }
      />
      <Route
        path="/movements"
        element={
          <ProtectedRoute>
            <MovementsList />
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        }
      />
    </Route>,
  ),
);

export { Router };
