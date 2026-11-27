@echo off
set "PATH=C:\Users\SHaaN\.gemini\antigravity\brain\47afa069-1d89-433f-8b1a-fc5de89d155b\scratch\node\node-v22.14.0-win-x64;%PATH%"
cd /d "%~dp0"
start "" "http://localhost:3000"
call npm.cmd run dev
