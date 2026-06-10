from flask import Blueprint, request, jsonify
from models import db, User

import os
from werkzeug.utils import secure_filename
from datetime import datetime

auth_bp = Blueprint('auth', __name__, url_prefix='/api/auth')

UPLOAD_FOLDER = 'static/uploads'
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif'}

def allowed_file(filename):
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

@auth_bp.route('/debug/update-schema', methods=['POST'])
def update_schema():
    """
    Debug endpoint to update user table schema by raw SQL if needed,
    or just use force_nuke_db.py manually.
    Actually, let's just add the column via raw SQL for convenience if it doesn't exist.
    """
    try:
        from sqlalchemy import text
        # Check if column exists
        result = db.session.execute(text("SHOW COLUMNS FROM users LIKE 'signature'"))
        if not result.fetchone():
            print("Adding signature column...")
            db.session.execute(text("ALTER TABLE users ADD COLUMN signature VARCHAR(255) NULL"))
            
        # Check exam_year
        result = db.session.execute(text("SHOW COLUMNS FROM users LIKE 'exam_year'"))
        if not result.fetchone():
            print("Adding exam_year column...")
            db.session.execute(text("ALTER TABLE users ADD COLUMN exam_year INT NULL"))

        db.session.commit()
        return jsonify({'message': 'Schema updated'}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.json
    username = data.get('username')
    password = data.get('password')
    
    if not username or not password:
        return jsonify({'error': 'Username and password required'}), 400
        
    if User.query.filter_by(username=username).first():
        return jsonify({'error': 'Username already exists'}), 400
        
    user = User(username=username, nickname=username, stage='Basic')
    user.set_password(password)
    db.session.add(user)
    db.session.commit()
    
    return jsonify({'message': 'User registered successfully', 'user': user.to_dict()}), 201

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.json
    username = data.get('username')
    password = data.get('password')
    
    user = User.query.filter_by(username=username).first()
    
    if user and user.check_password(password):
        return jsonify({'message': 'Login successful', 'user': user.to_dict()}), 200
    
    return jsonify({'error': 'Invalid username or password'}), 401

@auth_bp.route('/profile/<int:user_id>', methods=['GET'])
def get_profile(user_id):
    user = User.query.get_or_404(user_id)
    return jsonify(user.to_dict())

@auth_bp.route('/profile/<int:user_id>', methods=['PUT'])
def update_profile(user_id):
    user = User.query.get_or_404(user_id)
    data = request.json
    
    user.nickname = data.get('nickname', user.nickname)
    user.target_school = data.get('target_school', user.target_school)
    user.target_major = data.get('target_major', user.target_major)
    user.stage = data.get('stage', user.stage)
    
    if hasattr(user, 'signature'):
        user.signature = data.get('signature', user.signature)
    
    if hasattr(user, 'exam_year'):
        user.exam_year = data.get('exam_year', user.exam_year)

    db.session.commit()
    return jsonify({'message': 'Profile updated', 'user': user.to_dict()})

@auth_bp.route('/avatar/<int:user_id>', methods=['POST'])
def upload_avatar(user_id):
    if 'file' not in request.files:
        return jsonify({'error': 'No file part'}), 400
    file = request.files['file']
    if file.filename == '':
        return jsonify({'error': 'No selected file'}), 400
    if file and allowed_file(file.filename):
        filename = secure_filename(file.filename)
        # Create directory if not exists
        if not os.path.exists(UPLOAD_FOLDER):
            os.makedirs(UPLOAD_FOLDER)
            
        timestamp = datetime.now().strftime('%Y%m%d%H%M%S')
        new_filename = f"user_{user_id}_{timestamp}_{filename}"
        file.save(os.path.join(UPLOAD_FOLDER, new_filename))
        
        user = User.query.get_or_404(user_id)
        # Construct avatar URL (assuming static folder is served at root /static)
        # Note: We need to make sure app.py serves static files correctly
        avatar_url = f"/static/uploads/{new_filename}"
        user.avatar = avatar_url
        db.session.commit()
        
        return jsonify({'message': 'Avatar uploaded', 'user': user.to_dict()})
    return jsonify({'error': 'File type not allowed'}), 400
