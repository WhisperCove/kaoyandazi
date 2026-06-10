from app import app, db
from sqlalchemy import text

def init_database():
    """
    Initializes the database by creating tables if they don't exist.
    Does NOT drop existing tables.
    """
    print("Initializing database...")
    with app.app_context():
        try:
            # Try to connect to ensure DB exists
            db.session.execute(text('SELECT 1'))
            print("Database connection successful.")
        except Exception as e:
            print(f"Error connecting to database: {e}")
            print("Please ensure the database is created and config.py is correct.")
            return

        print("Creating tables (if they don't exist)...")
        db.create_all()
        print("Database initialized successfully!")

if __name__ == '__main__':
    init_database()
