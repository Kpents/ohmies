@echo off
cd /d "%~dp0"
echo Building Ohmies...
call npm run build
if errorlevel 1 goto failed
echo Open http://localhost:4173 after the server starts.
call npm start
goto done
:failed
echo Build failed. Run npm ci first and check the output above. Python setup is documented in README.md.
:done
pause
