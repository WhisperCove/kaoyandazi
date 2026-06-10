from flask import Blueprint, request, jsonify
from models import db, Reminder

reminder_bp = Blueprint('reminders', __name__, url_prefix='/api/reminders')

@reminder_bp.route('/', methods=['GET'])
def get_reminders():
    reminders = Reminder.query.order_by(Reminder.id.desc()).all()
    return jsonify([reminder.to_dict() for reminder in reminders])

@reminder_bp.route('/', methods=['POST'])
def create_reminder():
    data = request.json
    new_reminder = Reminder(
        title=data.get('title'),
        time=data.get('time'),
        active=data.get('active', True),
        priority=data.get('priority', 'medium'),
        repeat_rule=data.get('repeat_rule', 'once'),
        tags=data.get('tags', ''),
        style=data.get('style', 'gentle')
    )
    db.session.add(new_reminder)
    db.session.commit()
    return jsonify(new_reminder.to_dict()), 201

@reminder_bp.route('/<int:id>', methods=['PUT'])
def update_reminder(id):
    reminder = Reminder.query.get_or_404(id)
    data = request.json
    
    reminder.title = data.get('title', reminder.title)
    reminder.time = data.get('time', reminder.time)
    if 'active' in data:
        reminder.active = data['active']
    reminder.priority = data.get('priority', reminder.priority)
    reminder.repeat_rule = data.get('repeat_rule', reminder.repeat_rule)
    reminder.tags = data.get('tags', reminder.tags)
    reminder.style = data.get('style', reminder.style)
    
    db.session.commit()
    return jsonify(reminder.to_dict())

@reminder_bp.route('/<int:id>', methods=['DELETE'])
def delete_reminder(id):
    reminder = Reminder.query.get_or_404(id)
    db.session.delete(reminder)
    db.session.commit()
    return '', 204

@reminder_bp.route('/<int:id>/toggle', methods=['PATCH'])
def toggle_reminder(id):
    reminder = Reminder.query.get_or_404(id)
    reminder.active = not reminder.active
    db.session.commit()
    return jsonify(reminder.to_dict())

@reminder_bp.route('/debug/reset-schema', methods=['POST'])
def reset_schema():
    """
    Debug endpoint to update database schema by dropping and recreating tables.
    Use with caution!
    """
    try:
        # We need to import all models to ensure create_all works for everything
        # They are likely imported in app.py or models.py
        from sqlalchemy import text
        
        # Disable FK checks for MySQL
        db.session.execute(text('SET FOREIGN_KEY_CHECKS = 0'))
        
        # Drop Reminders table specifically if we want to be less destructive, 
        # but to be safe with relations, dropping all is easier for dev.
        # However, to avoid nuking User data, maybe just drop reminders?
        # The error is likely only on Reminders.
        Reminder.__table__.drop(db.engine)
        
        # Recreate
        Reminder.__table__.create(db.engine)
        
        # Re-enable FK
        db.session.execute(text('SET FOREIGN_KEY_CHECKS = 1'))
        db.session.commit()
        
        return jsonify({'message': 'Reminder table schema reset successfully'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500
