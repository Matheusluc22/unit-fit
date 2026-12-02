@echo off
title UniFit Local Server
echo Iniciando servidor UniFit em http://localhost:8080/ ...
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0serve.ps1"
pause

