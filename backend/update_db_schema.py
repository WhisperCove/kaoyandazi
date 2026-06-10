from app import app, db
from sqlalchemy import text

def update():
    with app.app_context():
        try:
            print("Checking signature column...")
            # Use raw connection for DDL if needed, but execute should work
            result = db.session.execute(text("SHOW COLUMNS FROM users LIKE 'signature'"))
            if not result.fetchone():
                print("Adding signature column...")
                db.session.execute(text("ALTER TABLE users ADD COLUMN signature VARCHAR(255) NULL"))
                db.session.commit()
                print("Success: signature column added.")
            else:
                print("Signature column already exists.")
        except Exception as e:
            print(f"Error: {e}")

if __name__ == '__main__':
    update()
