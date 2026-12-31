@echo off
title Golu Pigeon Net Service - Local Server
echo ========================================================
echo   Golu  PIGEON NET SERVICE - LOCAL SERVER LAUNCHER
echo ========================================================
echo Starting server on http://localhost:8080/ ...
powershell -ExecutionPolicy Bypass -File "%~dp0server.ps1"
pause
