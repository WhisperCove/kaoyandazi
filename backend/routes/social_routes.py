from flask import Blueprint, request, jsonify
from models import db, Post, User, PostLike, Comment
import json
import os
from werkzeug.utils import secure_filename
from datetime import datetime
from sqlalchemy.exc import IntegrityError

social_bp = Blueprint('social', __name__, url_prefix='/api/social')

UPLOAD_FOLDER = 'static/uploads'
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'mp4', 'mov', 'avi', 'm4v'}

def allowed_file(filename):
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

@social_bp.route('/posts', methods=['GET'])
def get_posts():
    user_id = request.args.get('user_id', type=int) # Filter by user (e.g. for profile page)
    current_user_id = request.args.get('current_user_id', type=int) # Who is viewing (for like status)
    
    # Pagination
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 10, type=int)
    
    query = Post.query
    
    # If user_id is provided, filter posts by that user (Profile Page logic)
    if user_id:
        query = query.filter_by(user_id=user_id)
        
    pagination = query.order_by(Post.created_at.desc()).paginate(
        page=page, per_page=per_page, error_out=False
    )
    
    posts = pagination.items
    result = []
    
    for post in posts:
        post_data = post.to_dict()
        # Check if current user liked this post
        is_liked = False
        if current_user_id:
            like = PostLike.query.filter_by(user_id=current_user_id, post_id=post.id).first()
            if like:
                is_liked = True
        post_data['is_liked'] = is_liked
        
        # Attach comments
        comments = Comment.query.filter_by(post_id=post.id).order_by(Comment.created_at.asc()).all()
        post_data['comments'] = [c.to_dict() for c in comments]
        
        result.append(post_data)
        
    return jsonify(result)

@social_bp.route('/posts', methods=['POST'])
def create_post():
    data = request.json
    user_id = data.get('user_id')
    content = data.get('content')
    images = data.get('images', []) 
    linked_note_id = data.get('linked_note_id')
    
    # Ensure images is a list, and convert to JSON string
    if not isinstance(images, list):
        images = []
        
    if not user_id:
        return jsonify({'error': 'User ID required'}), 400
        
    new_post = Post(
        user_id=user_id,
        content=content,
        images=json.dumps(images),
        linked_note_id=linked_note_id
    )
    db.session.add(new_post)
    db.session.commit()
    return jsonify(new_post.to_dict()), 201

@social_bp.route('/posts/<int:id>', methods=['DELETE'])
def delete_post(id):
    post = Post.query.get_or_404(id)
    # Ideally check permission here
    
    # Delete associated likes and comments first (cascade logic or manual)
    PostLike.query.filter_by(post_id=id).delete()
    Comment.query.filter_by(post_id=id).delete()
    
    db.session.delete(post)
    db.session.commit()
    return jsonify({'message': 'Post deleted'})

@social_bp.route('/posts/<int:id>/like', methods=['POST'])
def toggle_like(id):
    data = request.json
    user_id = data.get('user_id')
    if not user_id:
        return jsonify({'error': 'User ID required'}), 400
        
    post = Post.query.get_or_404(id)
    
    # Check if already liked
    like = PostLike.query.filter_by(user_id=user_id, post_id=id).first()
    
    if like:
        # Unlike
        db.session.delete(like)
        post.likes_count = max(0, post.likes_count - 1)
        action = 'unliked'
    else:
        # Like
        new_like = PostLike(user_id=user_id, post_id=id)
        db.session.add(new_like)
        post.likes_count += 1
        action = 'liked'
        
    db.session.commit()
    
    return jsonify({
        'action': action,
        'likes_count': post.likes_count,
        'is_liked': action == 'liked'
    })

@social_bp.route('/posts/<int:id>/comments', methods=['GET'])
def get_comments(id):
    comments = Comment.query.filter_by(post_id=id).order_by(Comment.created_at.asc()).all()
    return jsonify([c.to_dict() for c in comments])

@social_bp.route('/posts/<int:id>/comments', methods=['POST'])
def add_comment(id):
    data = request.json
    user_id = data.get('user_id')
    content = data.get('content')
    parent_id = data.get('parent_id')
    
    if not user_id or not content:
        return jsonify({'error': 'User ID and content required'}), 400
        
    post = Post.query.get_or_404(id)
    
    comment = Comment(
        user_id=user_id,
        post_id=id,
        content=content,
        parent_id=parent_id
    )
    db.session.add(comment)
    post.comments_count += 1
    db.session.commit()
    
    return jsonify(comment.to_dict()), 201

@social_bp.route('/comments/<int:id>', methods=['DELETE'])
def delete_comment(id):
    comment = Comment.query.get_or_404(id)
    post_id = comment.post_id
    post = Post.query.get(post_id)
    
    db.session.delete(comment)
    if post:
        post.comments_count = max(0, post.comments_count - 1)
        
    db.session.commit()
    return jsonify({'message': 'Comment deleted'})

import uuid

@social_bp.route('/upload', methods=['POST'])
def upload_image():
    if 'file' not in request.files:
        return jsonify({'error': 'No file part'}), 400
    file = request.files['file']
    if file.filename == '':
        return jsonify({'error': 'No selected file'}), 400
    if file and allowed_file(file.filename):
        # Generate safe unique filename
        ext = file.filename.rsplit('.', 1)[1].lower()
        new_filename = f"social_{datetime.now().strftime('%Y%m%d%H%M%S')}_{uuid.uuid4().hex[:8]}.{ext}"
        
        # Create directory if not exists
        if not os.path.exists(UPLOAD_FOLDER):
            os.makedirs(UPLOAD_FOLDER)
            
        file.save(os.path.join(UPLOAD_FOLDER, new_filename))
        
        # URL for frontend
        url = f"/static/uploads/{new_filename}"
        return jsonify({'message': 'Uploaded', 'url': url})
    return jsonify({'error': 'File type not allowed'}), 400
