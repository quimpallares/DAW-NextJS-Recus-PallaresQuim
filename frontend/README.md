# FlightBoard — Frontend Next.js

## 2.1 Descripción del proyecto

FlightBoard es una aplicación de gestión de vuelos desarrollada con **Next.js (App Router)**. Permite visualizar un listado de vuelos en tiempo real, filtrarlos por origen/destino, ver el detalle de cada vuelo, y si el usuario está autenticado, editar y eliminar vuelos.

Dirigida a administradores de aeropuerto o usuarios interesados en consultar el estado de los vuelos.

---

## 2.2 Cómo ejecutar en local

### Requisitos

- Node.js v20 o superior
- Docker Desktop (para el backend + MongoDB)

### Instalación

```bash
# 1. Clona el repositorio
git clone <url-del-repositorio>
cd DAW-NextJS-Recus-PallaresQuim

# 2. Levanta el backend y la base de datos con Docker
docker-compose up -d

# 3. Entra al frontend
cd frontend

# 4. Instala dependencias
npm install

# 5. Configura las variables de entorno
cp .env.local.example .env.local
# Edita .env.local si es necesario (por defecto apunta a localhost:4000)

# 6. Arranca en desarrollo
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) en el navegador.

### Variables de entorno

| Variable | Descripción | Valor por defecto |
|---|---|---|
| `API_BASE_URL` | URL del backend para Server Components | `http://localhost:4000` |
| `NEXT_PUBLIC_API_BASE_URL` | URL del backend para Client Components (navegador) | `http://localhost:4000` |

> Si usas Docker para el frontend también, cambia `localhost` por `host.docker.internal`.

---

## 2.3 Enlace al vídeo de demostración

> [Enlace al vídeo — pendiente de subir]

---

## Explicación técnica

### Server Components

- `app/page.jsx` — Listado principal. Llama a `GET /api/v1/flights` en el servidor con ISR (`revalidate = 60`).
- `app/flights/[id]/page.jsx` — Detalle del vuelo. Llama a `GET /api/v1/flights/:id` en el servidor con ISR.

### Client Components

- `context/AuthContext.jsx` — `AuthProvider` con **useReducer** (acciones `LOGIN_SUCCESS` y `LOGOUT`) y **useContext**.
- `components/Header.jsx` — Cabecera con botón de logout. Usa **useContext** para leer el estado de auth.
- `components/FlightsListClient.jsx` — Lista interactiva. Usa **useState**, **useEffect** y **useMemo**.
- `components/FlightActions.jsx` — Editar/eliminar vuelo (solo si logueado). Usa **useState**, **useEffect** y **useContext**.
- `app/login/page.jsx` — Formulario de login. Usa **useState**.

### Contexto de autenticación

El `AuthProvider` usa `useReducer` con el siguiente estado:
```js
{ isAuthenticated: boolean, user: null | User, token: null | string }
```
Acciones: `LOGIN_SUCCESS` (guarda usuario + token) y `LOGOUT` (limpia todo y redirige a `/login`).

---

## Uso de IA

- **Herramienta utilizada:** Claude (Anthropic)
- **Para qué:** Generación de la estructura inicial de componentes, estilos con Tailwind y lógica de hooks.
- **Revisión:** Cada fichero generado fue revisado para ajustarlo a los requisitos del enunciado y verificar que los hooks se usaban correctamente en los contextos adecuados.
