@echo off 
chcp 65001 >nul 
echo 正在启动后端服务... 
echo. 
C:\Users\leon3\AppData\Local\Programs\Python\Python310\python.exe -m uvicorn app.main:app --reload --port 8000 
