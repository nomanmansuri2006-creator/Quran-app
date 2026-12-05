@echo off
setlocal
cd /d "%~dp0"

echo.
echo Noor phone preview
echo -----------------
echo On your phone, connect to the same Wi-Fi as this computer.
echo Find this computer's Wi-Fi IPv4 address below, then open:
echo     http://YOUR-COMPUTER-IP:8765
echo.
ipconfig | findstr /R /C:"IPv4 Address"
echo.
echo Keep this window open while using the app on your phone.
echo If Windows Firewall prompts you, allow access on private networks.
echo.
python -m http.server 8765 --bind 0.0.0.0
