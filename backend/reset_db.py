from app import app, db
from sqlalchemy import text

def reset_database():
    with app.app_context():
        # Disable foreign key checks to allow dropping tables with dependencies
        db.session.execute(text('SET FOREIGN_KEY_CHECKS = 0'))
        db.session.commit()
        
        print("Dropping all tables...")
        db.drop_all()
        
        print("Recreating all tables...")
        db.create_all()
        
        # Re-enable foreign key checks
        db.session.execute(text('SET FOREIGN_KEY_CHECKS = 1'))
        db.session.commit()
        
        print("Database reset successfully!")

if __name__ == '__main__':
    reset_database()
