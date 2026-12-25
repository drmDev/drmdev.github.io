@echo off
rem Double-click: shows the site on this PC and updates it when you save a file. Close the window to stop.
cd /d "%~dp0"
if not exist node_modules call npm install
start "" http://localhost:8080
call npm start
pause
