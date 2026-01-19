@echo off
echo Activating user account...
echo.

cd /d "%~dp0"

echo Running user activation script...
npx ts-node scripts/activate-user.ts

echo.
echo If successful, the user can now log in.
echo.
pause
