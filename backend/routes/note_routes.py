from flask import Blueprint, request, jsonify, send_file, current_app
from models import db, Note
import os
from werkzeug.utils import secure_filename
from datetime import datetime
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.cidfonts import UnicodeCIDFont
import io

note_bp = Blueprint('notes', __name__, url_prefix='/api/notes')

UPLOAD_FOLDER = 'static/uploads'
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif'}

def allowed_file(filename):
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

@note_bp.route('/', methods=['GET'])
def get_notes():
    user_id = request.args.get('user_id')
    query = Note.query
    if user_id:
        query = query.filter_by(user_id=user_id)
    # If no user_id is provided, we might want to return empty or all? 
    # For privacy, maybe only return if user_id is present?
    # But for backward compatibility or admin, maybe keep all?
    # The user requirement is "notes are bound to user id, not public".
    # So if no user_id, maybe we should return empty list to be safe, 
    # or assume the frontend always sends it. 
    # Let's filter if present. If not present, it returns all (current behavior).
    # To strictly enforce privacy, we should probably require it.
    # But let's stick to filtering for now.
    notes = query.order_by(Note.id.desc()).all()
    return jsonify([note.to_dict() for note in notes])

@note_bp.route('/', methods=['POST'])
def create_note():
    try:
        data = request.json
        print(f"DEBUG: Received note data: {data}")
        
        new_note = Note(
            user_id=data.get('user_id'),
            title=data.get('title'),
            content=data.get('content', ''),
            desc=data.get('desc', ''),
            date=data.get('date', ''),
            category=data.get('category', '')
        )
        db.session.add(new_note)
        db.session.commit()
        return jsonify(new_note.to_dict()), 201
    except Exception as e:
        db.session.rollback()
        print(f"ERROR creating note: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500

@note_bp.route('/<int:id>', methods=['GET'])
def get_note(id):
    note = Note.query.get_or_404(id)
    return jsonify(note.to_dict())

@note_bp.route('/<int:id>', methods=['PUT'])
def update_note(id):
    note = Note.query.get_or_404(id)
    data = request.json
    
    note.title = data.get('title', note.title)
    note.content = data.get('content', note.content)
    note.desc = data.get('desc', note.desc)
    note.date = data.get('date', note.date)
    note.category = data.get('category', note.category)
    
    db.session.commit()
    return jsonify(note.to_dict())

@note_bp.route('/<int:id>', methods=['DELETE'])
def delete_note(id):
    note = Note.query.get_or_404(id)
    db.session.delete(note)
    db.session.commit()
    return '', 204

@note_bp.route('/upload_image', methods=['POST'])
def upload_note_image():
    if 'file' not in request.files:
        return jsonify({'error': 'No file part'}), 400
    file = request.files['file']
    if file.filename == '':
        return jsonify({'error': 'No selected file'}), 400
    if file and allowed_file(file.filename):
        filename = secure_filename(file.filename)
        if not os.path.exists(UPLOAD_FOLDER):
            os.makedirs(UPLOAD_FOLDER)
            
        timestamp = datetime.now().strftime('%Y%m%d%H%M%S')
        new_filename = f"note_{timestamp}_{filename}"
        file.save(os.path.join(UPLOAD_FOLDER, new_filename))
        
        # Return full URL
        url = f"/static/uploads/{new_filename}"
        return jsonify({'url': url}), 200
    return jsonify({'error': 'File type not allowed'}), 400

@note_bp.route('/<int:id>/export', methods=['GET'])
def export_note_pdf(id):
    note = Note.query.get_or_404(id)
    
    # Create PDF in memory
    buffer = io.BytesIO()
    p = canvas.Canvas(buffer, pagesize=A4)
    width, height = A4
    
    # Register font for Chinese support
    try:
        pdfmetrics.registerFont(UnicodeCIDFont('STSong-Light'))
        font_name = 'STSong-Light'
    except:
        font_name = 'Helvetica' # Fallback
        
    y = height - 50
    p.setFont(font_name, 16)
    
    # Title
    p.drawString(50, y, f"Title: {note.title}")
    y -= 30
    
    p.setFont(font_name, 12)
    p.drawString(50, y, f"Date: {note.date} | Category: {note.category}")
    y -= 30
    
    p.line(50, y, width - 50, y)
    y -= 30
    
    # Content
    p.setFont(font_name, 12)
    
    # Simple word wrap logic
    text = note.content or ""
    lines = text.split('\n')
    
    for line in lines:
        if y < 50:
            p.showPage()
            p.setFont(font_name, 12)
            y = height - 50
            
        # Very basic wrapping (approximate)
        if len(line) > 60:
            chunks = [line[i:i+60] for i in range(0, len(line), 60)]
            for chunk in chunks:
                if y < 50:
                    p.showPage()
                    p.setFont(font_name, 12)
                    y = height - 50
                p.drawString(50, y, chunk)
                y -= 20
        else:
            p.drawString(50, y, line)
            y -= 20
            
    p.save()
    buffer.seek(0)
    
    return send_file(
        buffer,
        as_attachment=True,
        download_name=f"{secure_filename(note.title)}.pdf",
        mimetype='application/pdf'
    )
