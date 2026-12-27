@echo off
rem Task Scheduler chay tep nay luc 10h. Chay tay: nhay dup tep nay.
chcp 65001 >nul
cd /d "%~dp0"
if not exist node_modules\playwright call npm install --no-audit --no-fund
node chay.js %*
