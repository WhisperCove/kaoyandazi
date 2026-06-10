from flask import Flask
from flask_cors import CORS
from config import Config
from models import db
from routes.note_routes import note_bp
from routes.reminder_routes import reminder_bp
from routes.auth_routes import auth_bp
from routes.social_routes import social_bp
from routes.ocr_routes import ocr_bp

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)
    
    # Initialize extensions
    CORS(app) # Enable CORS for all routes
    db.init_app(app)
    
    # Register blueprints
    app.register_blueprint(note_bp)
    app.register_blueprint(reminder_bp)
    app.register_blueprint(auth_bp)
    app.register_blueprint(social_bp)
    app.register_blueprint(ocr_bp)
    
    # Create tables
    with app.app_context():
        db.create_all()
        
    return app

app = create_app()

@app.route('/')
def hello_world():
    return 'Kaoyan Backend is Running!'

if __name__ == '__main__':
    app.run(debug=True, host='10.89.178.65', port=5000)
