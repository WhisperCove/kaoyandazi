from app import app, db
from sqlalchemy import text

def robust_reset_database():
    with app.app_context():
        try:
            # Create a connection to execute raw SQL
            with db.engine.connect() as connection:
                # Disable foreign key checks
                connection.execute(text('SET FOREIGN_KEY_CHECKS = 0'))
                
                # Get all table names
                result = connection.execute(text("SHOW TABLES"))
                tables = [row[0] for row in result]
                
                # Drop each table individually
                for table in tables:
                    print(f"Dropping table: {table}")
                    connection.execute(text(f"DROP TABLE IF EXISTS `{table}`"))
                
                # Re-enable foreign key checks
                connection.execute(text('SET FOREIGN_KEY_CHECKS = 1'))
                connection.commit()
                
            print("All tables dropped successfully.")
            
            # Recreate all tables using SQLAlchemy models
            print("Recreating tables from models...")
            db.create_all()
            print("Database reset complete!")
            
        except Exception as e:
            print(f"An error occurred: {e}")

if __name__ == '__main__':
    robust_reset_database()
