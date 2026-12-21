How GPS Finds Your Location - render package (daylight look, approved 21 Dec 2026)
1. Join the parts:   copy /b gps-render.tar.part* gps-render.tar   (cmd)  then   tar -xf gps-render.tar
2. Needs: Node + the GUStudio kit (C:\Users\P15s\GUStudio\kit, with node_modules/playwright and three), ffmpeg on PATH.
3. Check first: node %USERPROFILE%\GUStudio\kit\render.mjs proj snap --q "ch=ch26&day" --at 28.2   (one 4K still)
4. Render: powershell -ExecutionPolicy Bypass -File render_film.ps1   (ch01-32 to D:\ShellOff3D\ShellOff-GPS-film, resumes if stopped)
Day mode is the "&day" in --q. GTAO stays off. One render at a time.
