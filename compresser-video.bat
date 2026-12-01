@echo off
REM Compresse la video d'intro pour le web -> public\video\intro.mp4
REM Usage : glisser-deposer la video source sur ce fichier (ffmpeg doit etre installe).
if "%~1"=="" ( echo Glissez la video source sur ce fichier. & pause & exit /b )
if not exist public\video mkdir public\video
ffmpeg -y -i "%~1" -vf "scale=1280:-2" -c:v libx264 -crf 28 -preset slow -c:a aac -b:a 128k -movflags +faststart public\video\intro.mp4
echo Termine : public\video\intro.mp4
pause
