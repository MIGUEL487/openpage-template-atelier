@echo off
REM Atalho para Windows: entra na pasta do projeto e abre o painel.
cd /d "%~dp0..\.."
python tools\produtos\app.py
pause
