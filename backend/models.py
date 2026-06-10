from flask_sqlalchemy import SQLAlchemy
from datetime import datetime
from werkzeug.security import generate_password_hash, check_password_hash

db = SQLAlchemy()

class User(db.Model):
    __tablename__ = 'users'
    
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    nickname = db.Column(db.String(80), nullable=True)
    avatar = db.Column(db.String(255), nullable=True)
    target_school = db.Column(db.String(100), nullable=True)
    target_major = db.Column(db.String(100), nullable=True)
    stage = db.Column(db.String(50), nullable=True) # e.g., 'Basic', 'Sprint'
    signature = db.Column(db.String(255), nullable=True) # Personalized signature
    exam_year = db.Column(db.Integer, nullable=True) # Target exam year
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)

    def to_dict(self):
        return {
            'id': self.id,
            'username': self.username,
            'nickname': self.nickname,
            'avatar': self.avatar,
            'target_school': self.target_school,
            'target_major': self.target_major,
            'stage': self.stage,
            'signature': self.signature,
            'exam_year': self.exam_year
        }

class Note(db.Model):
    __tablename__ = 'notes'
    
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=True) # Make nullable for backward compatibility or simple testing
    title = db.Column(db.String(255), nullable=False)
    content = db.Column(db.Text, nullable=True) # Rich text HTML
    desc = db.Column(db.String(255), nullable=True)
    date = db.Column(db.String(50), nullable=True)
    category = db.Column(db.String(50), nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'title': self.title,
            'content': self.content,
            'desc': self.desc,
            'date': self.date,
            'category': self.category
        }

class Reminder(db.Model):
    __tablename__ = 'reminders'
    
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=True)
    title = db.Column(db.String(255), nullable=False)
    detail = db.Column(db.String(255), nullable=True)
    time = db.Column(db.String(50), nullable=False)
    active = db.Column(db.Boolean, default=True)
    priority = db.Column(db.String(20), default='medium')
    type = db.Column(db.String(20), default='daily') # 'knowledge' or 'daily'
    repeat_rule = db.Column(db.String(100), default='once') # 'once', 'daily', 'weekly:1,3,5'
    tags = db.Column(db.String(255), nullable=True) # JSON string or comma separated e.g. "Eat,Sleep"
    style = db.Column(db.String(50), default='gentle') # 'gentle', 'simple', 'energetic'
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'title': self.title,
            'detail': self.detail,
            'time': self.time,
            'active': self.active,
            'priority': self.priority,
            'type': self.type,
            'repeat_rule': self.repeat_rule,
            'tags': self.tags,
            'style': self.style
        }

class Post(db.Model):
    __tablename__ = 'posts'
    
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    content = db.Column(db.Text, nullable=True)
    images = db.Column(db.Text, nullable=True) # JSON string of image URLs
    linked_note_id = db.Column(db.Integer, db.ForeignKey('notes.id'), nullable=True)
    likes_count = db.Column(db.Integer, default=0)
    comments_count = db.Column(db.Integer, default=0)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    user = db.relationship('User', backref=db.backref('posts', lazy=True))
    note = db.relationship('Note', backref=db.backref('posts', lazy=True))

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'user_nickname': self.user.nickname if self.user else 'Unknown',
            'user_avatar': self.user.avatar if self.user else '',
            'content': self.content,
            'images': self.images,
            'linked_note_id': self.linked_note_id,
            'likes_count': self.likes_count,
            'comments_count': self.comments_count,
            'created_at': self.created_at.strftime('%Y-%m-%d %H:%M:%S')
        }

class PostLike(db.Model):
    __tablename__ = 'post_likes'
    
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    post_id = db.Column(db.Integer, db.ForeignKey('posts.id'), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Ensure unique like per user per post
    __table_args__ = (db.UniqueConstraint('user_id', 'post_id', name='unique_user_post_like'),)

class Comment(db.Model):
    __tablename__ = 'comments'
    
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    post_id = db.Column(db.Integer, db.ForeignKey('posts.id'), nullable=False)
    content = db.Column(db.Text, nullable=False)
    parent_id = db.Column(db.Integer, db.ForeignKey('comments.id'), nullable=True) # For nested replies
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    user = db.relationship('User', backref=db.backref('comments', lazy=True))
    replies = db.relationship('Comment', backref=db.backref('parent', remote_side=[id]), lazy=True)

    def to_dict(self):
        parent_nickname = None
        if self.parent_id and self.parent:
             parent_nickname = self.parent.user.nickname if self.parent.user else 'Unknown'
             
        return {
            'id': self.id,
            'user_id': self.user_id,
            'user_nickname': self.user.nickname if self.user else 'Unknown',
            'user_avatar': self.user.avatar if self.user else '',
            'post_id': self.post_id,
            'content': self.content,
            'parent_id': self.parent_id,
            'parent_user_nickname': parent_nickname,
            'parent_user_id': self.parent.user_id if self.parent else None,
            'created_at': self.created_at.strftime('%Y-%m-%d %H:%M:%S')
        }
