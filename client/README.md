# Cliente — Banco de Alimentos

Frontend: React + TypeScript + Vite + Ant Design.

## Requisitos

- Node 24+
- Yarn 4 (Corepack)
- La API corriendo (ver [`api/README.md`](../api/README.md))

## Puesta en marcha

### 1. Dependencias

```bash
yarn install
```

### 2. Variables de entorno

```bash
cp .env.example .env
```

`VITE_API_URL` define la URL base de la API (por defecto `http://localhost:4000`). Las variables de Vite se incorporan al bundle al compilar.

### 3. Correr el cliente

Con la API levantada:

```bash
yarn dev
# Cliente en http://localhost:5173
```

Para ingresar se utilizar el usuario coordinador creado por la migración inicial de la API (por defecto `admin@banco.org` / `admin1234`).

### 4. Tests

```bash
yarn test
```

El reporte de cobertura queda en `coverage/`:

```bash
yarn test:coverage
```

## Build y ejecución

### 1. Compilar

```bash
yarn build
```

El build genera el cliente y su servidor Express en `dist/`.

### 2. Ejecutar

```bash
node dist/server.js
# Cliente en http://localhost:3000
```

El puerto se puede cambiar con la variable `PORT`.

Si se sirve el cliente en otro origen se debe actualizar `CORS_ORIGIN` en `api/.env` para que coincida (por ejemplo, `http://localhost:3000`).

## Scripts

| Comando              | Qué hace                                   |
| -------------------- | ------------------------------------------ |
| `yarn dev`           | Cliente en desarrollo (Vite)               |
| `yarn build`         | Compila el cliente y el servidor a `dist/` |
| `yarn test`          | Tests con Vitest                           |
| `yarn test:watch`    | Tests con Vitest en modo watch             |
| `yarn test:coverage` | Tests + coverage                           |
