@echo off
setlocal enabledelayedexpansion

echo Checking backend server on port 8080...
echo.

REM Check if port 8080 is listening
echo Checking port 8080...
netstat -ano | findstr ":8080" >nul 2>&1
if %errorlevel% equ 0 (
    echo Port 8080 is LISTENING
) else (
    echo Port 8080 is NOT LISTENING
)
echo.

REM Try to test the API endpoints using Windows built-in tools
echo Testing API endpoints...
echo.

REM Test 1: /api/auth/test
echo Test 1: GET http://localhost:8080/api/auth/test
powershell -Command "try { $response = Invoke-WebRequest -Uri 'http://localhost:8080/api/auth/test' -TimeoutSec 5 -ErrorAction Stop; Write-Host 'Status:' $response.StatusCode; Write-Host 'Response:' $response.Content } catch { Write-Host 'Error:' $_.Exception.Message }"
echo.

REM Test 2: /api/products
echo Test 2: GET http://localhost:8080/api/products
powershell -Command "try { $response = Invoke-WebRequest -Uri 'http://localhost:8080/api/products' -TimeoutSec 5 -ErrorAction Stop; Write-Host 'Status:' $response.StatusCode; Write-Host 'Response:' $response.Content.Substring(0, [Math]::Min(500, $response.Content.Length)) } catch { Write-Host 'Error:' $_.Exception.Message }"
