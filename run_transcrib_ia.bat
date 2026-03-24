@echo off
echo.
echo  _________                                                _   _       _
echo ^|__    __^|                                              (_) (_)     (_)
echo    ^|  ^|  _ __  ____ _  _ __   _____   ___  _ __  _  _ _  _   _  ____ _   _ _
echo    ^|  ^| ^| '__^|/ _  ^| ^|^| '_ \ /  ___^| /  _^|^| '__^|^| ^|^| ^| ^|^| ^| ^| ^|/ _  ^| ^| / _` ^|
echo    ^|  ^| ^| ^|  ^| (_^| ^| ^|^| ^| ^| ^|\___  \^|  (_ ^| ^|   ^| ^|^| ^| ^|^| ^|_^| ^|^| (_^| ^| ^|^| (_^| ^|
echo    ^|__^| ^|_^|   \__,_^|_^|^|_^| ^|_^|/_____/ \___^|^|_^|    \__,_^|^|_^|\__,_^| \__,_^|_^| \__,_^|
echo.
echo  -------------------------------------------------------------
echo   Transcrib.ia v1.0.0 - Professional AI Transcription Hub
echo   Author: Matias Urbano ^<urbanomatias007@gmail.com^>
echo  -------------------------------------------------------------
echo.
echo  [SYSTEM] Starting all services...

:: Start Backend in a new window
start cmd /k "cd backend && venv\Scripts\activate && uvicorn app.main:app --host 0.0.0.0 --port 8000"

:: Start Frontend in a new window
start cmd /k "cd frontend && npm run dev"

echo.
echo Waiting 5 seconds for the frontend server to initialize...
echo The application will open automatically in your browser.
echo.
timeout /t 5 /nobreak > NUL
start http://localhost:5173

echo.
echo Application started successfully.
echo Do not close the command windows while using the app.
pause
