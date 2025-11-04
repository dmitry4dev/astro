#!/usr/bin/env python3
"""
Скрипт для запуска астрологического движка
"""

import uvicorn
import os
from main import app

if __name__ == "__main__":
    host = os.getenv("HOST", "0.0.0.0")
    port = int(os.getenv("PORT", 8000))
    debug = os.getenv("DEBUG", "True").lower() == "true"
    
    print(f"🚀 Запуск астрологического движка на {host}:{port}")
    print(f"📊 API документация: http://{host}:{port}/docs")
    print(f"🔍 Swagger UI: http://{host}:{port}/redoc")
    
    uvicorn.run(
        "main:app",
        host=host,
        port=port,
        reload=debug,
        log_level="info"
    )
