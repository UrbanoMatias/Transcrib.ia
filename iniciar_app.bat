@echo off
echo Iniciando Transcribir.ia...

:: Start Backend in a new window
start cmd /k "cd backend && venv\Scripts\activate && uvicorn app.main:app --host 0.0.0.0 --port 8000"

:: Start Frontend in a new window
start cmd /k "cd frontend && npm run dev"

echo Aplicacion iniciada. 
echo Backend en: http://localhost:8000
echo Frontend en: http://localhost:5173
echo.
echo No cierres las ventanas de comandos mientras uses la app.
pause
