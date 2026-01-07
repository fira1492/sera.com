@echo off
set NEXT_TELEMETRY_DISABLED=1
echo Starting build... > build_log.txt
call npm run build >> build_log.txt 2>&1
echo Build finished with error level %ERRORLEVEL% >> build_log.txt
