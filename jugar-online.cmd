@echo off
title Defensa 3D - Servidor Online (Cloudflare Tunnel)
cd /d "%~dp0"
echo ============================================================
echo   DEFENSA DE TITULO 3D - MODO ONLINE RAPIDO
echo ============================================================
echo.
echo [1/2] Iniciando servidor local en http://localhost:5179 ...
start "Vite Defensa 3D" cmd /k "npm.cmd run dev"
timeout /t 3 /nobreak >nul
echo [2/2] Abriendo tunel publico HTTPS (Cloudflare)...
echo Copia el enlace https://xxxx.trycloudflare.com y compartelo con tu equipo.
echo.
cloudflared tunnel --url http://localhost:5179
pause
