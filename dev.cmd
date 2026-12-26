@echo off
setlocal
cd /d "%~dp0" || exit /b 1
if not exist "node_modules\.bin\next.cmd" (
    call npm.cmd ci || goto failed
)
call npm.cmd run dev || goto failed
exit /b 0

:failed
pause
exit /b 1
