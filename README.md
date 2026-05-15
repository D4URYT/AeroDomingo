# Aerodomingo · PCE-aerolinea

Aplicación full-stack para gestión operativa de una aerolínea, con frontend modular en JavaScript vanilla, backend REST en Node.js y despliegue completo con Docker Compose.

## Qué incluye

- Dashboard con KPIs, alertas operativas, mapa de rutas y paneles ejecutivos.
- Módulo de vuelos con validaciones de aeronaves, rutas, tripulación y estado.
- Módulo de reservas con check-in, control de asientos, cancelación y descuentos.
- Módulo de clientes con fidelización, preferencias y reclamaciones.
- Módulo de flota con mantenimiento y disponibilidad.
- Módulo de personal con reglas operativas y productividad.
- Seguridad, transacciones y reportes conectados al backend.

## Arquitectura

- `index.html`, `styles.css`, `app.js`: puntos de entrada del frontend.
- `src/styles/`: estilos modulares por responsabilidad.
- `src/js/`: estado, cliente API, renderizado y lógica de interfaz.
- `backend/`: API REST con reglas de negocio y datos demo persistidos en memoria por proceso.
- `frontend-nginx/`: configuración Nginx para servir el frontend y hacer proxy a `/api`.

## Levantar con Docker

```bash
docker compose up --build
```

Servicios:

- Frontend: `http://localhost:8080`
- Backend API: `http://localhost:4000/api`

Con Docker Compose también deberías ver ambos contenedores en Docker Desktop:

- `aerodomingo-frontend`
- `aerodomingo-backend`

## Desarrollo local del backend

```bash
cd backend
npm install
npm run dev
```

Al levantar solo el backend en local:

- Interfaz HTML: `http://localhost:3000/`
- API JSON: `http://localhost:3000/api`

Usuarios demo para autenticación:

- `operaciones` / `aero123`
- `reservas` / `aero123`
- `seguridad` / `aero123`

Archivo SQL de referencia:

- `database/aerodomingo.sql`

Persistencia de sesiÃ³n:

- navegador: `localStorage`
- backend: `backend/src/data/sessions.json`

Nota sobre Docker Desktop:

- si ves solo la fila del proyecto `aerodomingo`, expÃ¡ndela para ver `aerodomingo-frontend` y `aerodomingo-backend`

## Reglas de negocio aplicadas

- No se programa un vuelo con aeronaves en mantenimiento.
- Una tripulación no puede operar más de un vuelo internacional en 24 horas.
- Una tripulación no puede operar más de dos vuelos nacionales en 24 horas.
- No se permite reservar un asiento ya ocupado en el mismo vuelo.
- La cancelación solo procede si faltan más de 24 horas para la salida.
- La cancelación aplica penalización del 50%.
- Clientes con más de 20 vuelos anuales reciben 2% de descuento sugerido.

## Estructura rápida

```text
.
├── backend/
├── frontend-nginx/
├── src/
├── app.js
├── index.html
├── styles.css
└── docker-compose.yml
```
