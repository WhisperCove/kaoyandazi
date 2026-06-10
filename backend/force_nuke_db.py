import pymysql
from config import Config

def nuke_database():
    try:
        # Connect to MySQL server (not the specific database yet)
        connection = pymysql.connect(
            host=Config.DB_HOST,
            user=Config.DB_USER,
            password=Config.DB_PASSWORD,
            port=int(Config.DB_PORT)
        )
        
        with connection.cursor() as cursor:
            # 1. Force drop the entire database (this kills all connections and tables)
            print(f"Dropping database {Config.DB_NAME}...")
            cursor.execute(f"DROP DATABASE IF EXISTS {Config.DB_NAME}")
            
            # 2. Recreate the database
            print(f"Recreating database {Config.DB_NAME}...")
            cursor.execute(f"CREATE DATABASE {Config.DB_NAME} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci")
            
        connection.commit()
        connection.close()
        print("Database nuked and recreated successfully!")
        
        # 3. Now use Flask-SQLAlchemy to create tables in the fresh DB
        from app import app, db
        with app.app_context():
            print("Creating tables from models...")
            db.create_all()
            print("Tables created successfully!")
            
    except Exception as e:
        print(f"An error occurred: {e}")

if __name__ == '__main__':
    nuke_database()
