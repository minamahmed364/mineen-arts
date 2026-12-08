@echo off
setlocal
cd /d "%~dp0"

rem Find Google Chrome (per-user install first, then system installs).
set "CHROME=%LOCALAPPDATA%\Google\Chrome\Application\chrome.exe"
if not exist "%CHROME%" set "CHROME=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
if not exist "%CHROME%" set "CHROME=%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"
if not exist "%CHROME%" set "CHROME="

echo Starting Mineen Arts at http://localhost:5173/
start "Mineen Arts Dev Server" cmd /c "npm run dev >nul 2>&1 & pause"
timeout /t 5 >nul

if defined CHROME (
  start "" "%CHROME%" http://localhost:5173/
) else (
  echo Chrome not found - opening your default browser instead.
  start "" http://localhost:5173/
)

echo.
echo Storefront is running. Close the "Mineen Arts Dev Server" window to stop it.
endlocal
