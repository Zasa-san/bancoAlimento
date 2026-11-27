# API — Banco de Alimentos

Backend: Node + Express 5 + TypeScript + MongoDB (Mongoose).

## Requisitos

- Node 24+
- Yarn 4 (Corepack)
- Docker + Docker Compose

## Puesta en marcha

### 1. Dependencias

```bash
yarn install
```

### 2. Variables de entorno

```bash
cp .env.example .env
```

### 3. Levantar MongoDB

```bash
docker compose up -d
```

Mongo queda en `mongodb://localhost:27017` con el **replica set `rs0`** (necesario para usar transacciones).

Verificar que el nodo sea primario:

```bash
docker compose exec mongo mongosh --eval "db.hello().isWritablePrimary"   # true
```

Bajar / resetear:

```bash
docker compose down        # baja Mongo (conserva datos)
docker compose down -v     # baja y borra el volumen de datos
```

### 4. Migraciones

Aplica las migraciones de datos pendientes (la primera crea el coordinador inicial):

```bash
yarn migrate
```

### 5. Correr la API

```bash
yarn dev
# GET http://localhost:4000/health → { "status": "ok" }
```

### 6. Logs

Los logs se guardan en `{apiFolder}/logs`. Los logs son rotativos de 14 días, o si superan los 20mb de tamaño.

## Scripts

| Comando              | Qué hace                        |
| -------------------- | ------------------------------- |
| `yarn dev`           | API en desarrollo (`tsx watch`) |
| `yarn build`         | Compila a `dist/`               |
| `yarn migrate`       | Aplica las migraciones de datos |
| `yarn test`          | Tests con Vitest                |
| `yarn test:watch`    | Tests con Vitest en modo watch  |
| `yarn test:coverage` | Tests + coverage                |
| `yarn typecheck`     | Chequeo de tipos (incluye tests) |

## Errores

Las respuestas de error tienen esta forma:

```json
{
  "error": {
    "code": "EMAIL_IN_USE",
    "message": "Email already in use"
  }
}
```

Los `code` son estables y están en inglés. El cliente debe traducirlos para mostrar los mensajes al usuario. Los `message` son mensajes por defecto para desarrollo, logs o fallback.

### Códigos principales

| Código | HTTP |
| --- | --- |
| `VALIDATION` | 400 |
| `BAD_REQUEST` | 400 |
| `CURRENT_PASSWORD_REQUIRED` | 400 |
| `INVALID_CURRENT_PASSWORD` | 400 |
| `AUTH_REQUIRED` | 401 |
| `INVALID_TOKEN` | 401 |
| `INVALID_CREDENTIALS` | 401 |
| `UNAUTHORIZED` | 401 |
| `FORBIDDEN` | 403 |
| `USER_NOT_FOUND` | 404 |
| `NOT_FOUND` | 404 |
| `EMAIL_IN_USE` | 409 |
| `LAST_COORDINATOR` | 409 |
| `CONFLICT` | 409 |
| `INTERNAL` | 500 |

Los errores de validación usan `code: "VALIDATION"` y devuelven los issues de Zod en `details`, con `code`, `path` y `message` en inglés:

```json
{
  "error": {
    "code": "VALIDATION",
    "message": "Validation failed",
    "details": [
      {
        "code": "invalid_format",
        "path": ["email"],
        "message": "Invalid email address"
      }
    ]
  }
}
```

El cliente debe validar los formularios por su cuenta. Estos detalles son solo un fallback y no están pensados para mostrarse directamente.
