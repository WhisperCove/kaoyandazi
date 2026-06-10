import os

class Config:
    # Database configuration
    # Priority: Environment variables > Hardcoded defaults
    DB_USER = os.environ.get('DB_USER') or 'root'
    DB_PASSWORD = os.environ.get('DB_PASSWORD') or 'root' 
    DB_HOST = os.environ.get('DB_HOST') or '127.0.0.1' # Changed from localhost to IP for better compatibility
    DB_PORT = os.environ.get('DB_PORT') or '3306'
    DB_NAME = os.environ.get('DB_NAME') or 'kaoyan_db'
    
    SQLALCHEMY_DATABASE_URI = f"mysql+pymysql://{DB_USER}:{DB_PASSWORD}@{DB_HOST}:{DB_PORT}/{DB_NAME}"
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    SQLALCHEMY_ENGINE_OPTIONS = {
        'pool_recycle': 28000,
        'pool_pre_ping': True,
    }
    
    # Secret key for session management (generate a random key in production)
    SECRET_KEY = os.environ.get('SECRET_KEY') or 'dev-secret-key'

    # Baidu OCR
    BAIDU_API_KEY = 'IIJDdH2ZDP4v8M7mff7Hd8Ed'
    BAIDU_SECRET_KEY = 'DnfNUqnl17qFIoXBX2NdGz46BFlNKVA7'
