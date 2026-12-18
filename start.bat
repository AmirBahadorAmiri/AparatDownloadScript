@echo off
cd /d "%~dp0"
where py >nul 2>nul
if %errorlevel%==0 (
  py proxy.py
  goto :eof
)
where python >nul 2>nul
if %errorlevel%==0 (
  python proxy.py
  goto :eof
)
where node >nul 2>nul
if %errorlevel%==0 (
  node proxy.js
  goto :eof
)
echo Python or Node.js not found. Install one of them to run the local proxy.
pause
