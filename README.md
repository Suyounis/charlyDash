# Marketplace Dashboard

React web app for **admin** and **user** dashboards. Connects to the Spring Boot backend.

## Features

- **Users**: Login/register, browse products & vehicles, create product/vehicle listings, place orders, upload payment proof (external transactions), view profile and order history.
- **Admins**: Everything above, plus approve/reject pending vehicles and approve/reject external payment documents.

## Tech

- Vite + React 18
- React Router 6
- Axios (JWT in `Authorization` header)
- CSS modules, dark theme

## Setup

1. Start the backend (port 8080):
   ```bash
   cd backend && mvn spring-boot:run
   ```

2. From this folder:
   ```bash
   npm install
   npm run dev
   ```

3. Open **http://localhost:5173**. The dev server proxies `/api` to `http://localhost:8080`.

## Build

```bash
npm run build
npm run preview   # serve build
```

For production, set your API base URL (e.g. via env or config) if the app is not served from the same origin as the API.

## Default ports

- Dashboard: **5173**
- Backend: **8080**
