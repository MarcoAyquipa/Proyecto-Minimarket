@echo off
echo Iniciando MiniMarket System...

:: 1. Iniciar el Backend
start "Backend Server" cmd /k "cd backend && npm run dev"

:: 2. Iniciar el Frontend
:: Esperamos 5 segundos para asegurar que el backend esté listo
timeout /t 5 /nobreak >nul
start "Frontend App" cmd /k "cd frontend && npm run dev"

:: 3. Abrir el navegador automáticamente
timeout /t 3 /nobreak >nul
start http://localhost:5173

echo Sistema operativo. Ventanas de consola abiertas en segundo plano.
exit