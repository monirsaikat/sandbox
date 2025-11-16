# Device Sandbox Simulator

A compact full-stack playground to drop virtual lights/fans into a canvas, tune their controls, and save presets. Frontend is React/Vite; backend is raw PHP + MySQL.

## Live URL: https://tech22.xyz/

## Prereqs
- Node 18+
- PHP 8+
- MySQL 8+ (or compatible)

## Backend setup (PHP + MySQL)
1. Create DB and tables:
   ```bash
   mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS device_sandbox"
   mysql -u root -p device_sandbox < backend/mysql_dump.sql
   ```
2. Configure creds:
   ```bash
   cp backend/.env.example backend/.env
   # edit backend/.env with your DB host/user/pass
   ```
3. Run the API (from `backend/`):
   ```bash
   php -S 0.0.0.0:8000 -t public
   ```
   Health check: `http://localhost:8000/api/health`

## Frontend setup (React/Vite)
1. Install deps:
   ```bash
   cd frontend
   npm install
   ```
2. Point the app at the backend (optional if using default):
   ```bash
   # frontend/.env
   VITE_API_BASE=http://localhost:8000/api
   ```
3. Run dev server:
   ```bash
   npm run dev
   # open http://localhost:5173
   ```
4. Production build (optional):
   ```bash
   npm run build
   npm run preview
   ```

## How it works
- Drag Light/Fan from the sidebar into the canvas.
- Use the control panel to toggle power, adjust color/speed/brightness, and watch the hero visual respond.
- Click “Save Preset” in the canvas header, name it, and it’s stored in MySQL. Presets appear in the sidebar and are draggable to restore.

## Folders
- `frontend/` – React UI, Vite config, API client, components.
- `backend/` – Public PHP endpoint (`public/index.php`), DB helper, schema dump.
