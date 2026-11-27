# Banco de Alimentos

Sistema de gestión para un banco de alimentos: autenticación con roles, donantes y donaciones, organizaciones beneficiarias, entregas, stock y campañas.

El repositorio está dividido en:

- `api/`: backend con Node.js, Express, TypeScript y MongoDB.
- `client/`: frontend con React, TypeScript y Ant Design.
- `bruno/`: colección de requests para probar la API.

## Requisitos

- [Node.js](https://nodejs.org/) 24 o superior
- [Yarn](https://yarnpkg.com/) 4 (se recomienda habilitarlo con Corepack)
- [Docker](https://www.docker.com/) y Docker Compose

Con Corepack:

```bash
corepack enable
```

## Desarrollo

### 1. Instalar dependencias

```bash
(cd api && yarn install)
(cd client && yarn install)
```

### 2. Configurar variables de entorno

```bash
cp api/.env.example api/.env
cp client/.env.example client/.env
```

Los valores por defecto alcanzan para desarrollo local. Si es la primera vez, revisá el usuario inicial en `api/.env`:

- Email: `admin@banco.org`
- Contraseña: `admin1234`

### 3. Levantar MongoDB

```bash
(cd api && docker compose up -d)
```

Esto inicia MongoDB en `mongodb://localhost:27017` como replica set `rs0` (necesario para transacciones).

### 4. Aplicar migraciones

```bash
(cd api && yarn migrate)
```

La migración inicial crea el usuario coordinador definido en `api/.env`.

### 5. Iniciar la API y el cliente

En dos terminales:

```bash
# Terminal 1: API en http://localhost:4000
(cd api && yarn dev)

# Terminal 2: cliente en http://localhost:5173
(cd client && yarn dev)
```

Verificar la API:

```bash
curl http://localhost:4000/health
# {"status":"ok"}
```

## Tests

La API usa Vitest, Supertest y una instancia en memoria de MongoDB, por lo que no hace falta tener Docker levantado para correr tests.

```bash
(cd api && yarn test)
(cd client && yarn test)
```

Para generar el reporte de cobertura:

```bash
(cd api && yarn test:coverage)
(cd client && yarn test:coverage)
```

El reporte queda en `api/coverage/` y `client/coverage/`.

## Build y ejecución

### 1. Compilar

```bash
(cd api && yarn build)
(cd client && yarn build)
```

### 2. Ejecutar

Asegurate de que MongoDB esté levantado y las migraciones aplicadas:

```bash
(cd api && docker compose up -d)
(cd api && yarn migrate)
```

Luego iniciá cada proceso:

```bash
# API en http://localhost:4000
(cd api && node dist/server.js)

# Cliente en http://localhost:3000
(cd client && node dist/server.js)
```

El puerto del cliente se puede cambiar con la variable `PORT`.

Si se sirve el cliente en otro puerto u origen se debe cambiar `CORS_ORIGIN` en `api/.env` para que coincida (por ejemplo, `http://localhost:3000`). Además, `VITE_API_URL` se incorpora al bundle al compilar, si cambia la URL de la API se debe volver a compilar el cliente.
