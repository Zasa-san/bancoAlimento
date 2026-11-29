import { API_ERROR_CODES, ApiError } from "./errors";

const ERROR_MESSAGES: Partial<Record<string, string>> = {
  [API_ERROR_CODES.INVALID_CREDENTIALS]: "Credenciales inválidas",
  [API_ERROR_CODES.EMAIL_IN_USE]: "El email ya está en uso",
  [API_ERROR_CODES.LAST_COORDINATOR]:
    "No se puede dejar el sistema sin un coordinador activo",
  [API_ERROR_CODES.CURRENT_PASSWORD_REQUIRED]: "Ingresá tu contraseña actual",
  [API_ERROR_CODES.INVALID_CURRENT_PASSWORD]:
    "La contraseña actual es incorrecta",
  [API_ERROR_CODES.USER_NOT_FOUND]: "Usuario no encontrado",
  [API_ERROR_CODES.PRODUCT_NOT_FOUND]: "Producto no encontrado",
  [API_ERROR_CODES.PRODUCT_NAME_IN_USE]: "Ya existe un producto con ese nombre",
  [API_ERROR_CODES.PRODUCT_IN_USE]:
    "No se puede eliminar un producto con movimientos de stock",
  [API_ERROR_CODES.PRODUCT_INACTIVE]:
    "El producto está desactivado; no admite nuevos ingresos",
  [API_ERROR_CODES.STOCK_NOT_FOUND]:
    "No hay stock para ese producto y mes de vencimiento",
  [API_ERROR_CODES.STOCK_INSUFFICIENT]:
    "La cantidad supera el stock disponible del lote",
  [API_ERROR_CODES.FORBIDDEN]: "No tenés permisos para realizar esta acción",
  [API_ERROR_CODES.AUTH_REQUIRED]:
    "Tu sesión expiró. Iniciá sesión nuevamente.",
  [API_ERROR_CODES.INVALID_TOKEN]:
    "Tu sesión expiró. Iniciá sesión nuevamente.",
  [API_ERROR_CODES.INTERNAL]: "Ocurrió un error inesperado.",
};

const getErrorMessage = (error: unknown, fallback: string): string =>
  error instanceof ApiError
    ? (ERROR_MESSAGES[error.code] ?? fallback)
    : fallback;

export { getErrorMessage };
