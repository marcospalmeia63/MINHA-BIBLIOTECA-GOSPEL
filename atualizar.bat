@echo off
cd /d "%~dp0"
powershell -ExecutionPolicy Bypass -File "%~dp0atualizar.ps1"
pause
