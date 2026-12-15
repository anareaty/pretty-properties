@echo off
set DRIVE=%~d0
set PATH=%DRIVE%\Apps\node;%PATH%
set npm_config_cache=%DRIVE%\Apps\node\npm-cache
set npm_config_prefix=%DRIVE%\Apps\node
cd /d "%~dp0"
call npm run dev
pause