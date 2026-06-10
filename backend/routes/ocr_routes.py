from flask import Blueprint, request, jsonify, current_app
import requests
import base64

ocr_bp = Blueprint('ocr', __name__, url_prefix='/api/ocr')

def get_access_token(api_key, secret_key):
    """
    Get Access Token from Baidu AI Open Platform
    """
    url = "https://aip.baidubce.com/oauth/2.0/token"
    params = {
        "grant_type": "client_credentials",
        "client_id": api_key,
        "client_secret": secret_key
    }
    try:
        response = requests.post(url, params=params)
        if response.status_code == 200:
            return response.json().get("access_token")
        else:
            print(f"Failed to get access token: {response.text}")
            return None
    except Exception as e:
        print(f"Error getting access token: {e}")
        return None

@ocr_bp.route('/recognize', methods=['POST'])
def recognize_text():
    if 'image' not in request.files:
        return jsonify({'error': 'No image file provided'}), 400
    
    file = request.files['image']
    if file.filename == '':
        return jsonify({'error': 'No selected file'}), 400

    try:
        # Read file content
        image_content = file.read()
        # Base64 encode
        b64_image = base64.b64encode(image_content).decode('utf-8')
        
        # Get Access Token
        api_key = current_app.config['BAIDU_API_KEY']
        secret_key = current_app.config['BAIDU_SECRET_KEY']
        access_token = get_access_token(api_key, secret_key)
        
        if not access_token:
            return jsonify({'error': 'Failed to authenticate with OCR service'}), 500
        
        # Call OCR API (General Basic)
        request_url = "https://aip.baidubce.com/rest/2.0/ocr/v1/general_basic"
        params = {"access_token": access_token}
        headers = {'content-type': 'application/x-www-form-urlencoded'}
        data = {"image": b64_image}
        
        response = requests.post(request_url, data=data, params=params, headers=headers)
        
        if response.status_code == 200:
            result = response.json()
            if 'words_result' in result:
                # Join all lines into a single string
                text = '\n'.join([item['words'] for item in result['words_result']])
                return jsonify({'text': text}), 200
            else:
                return jsonify({'error': 'No text recognized', 'details': result}), 200
        else:
            return jsonify({'error': 'OCR service error', 'details': response.text}), 500

    except Exception as e:
        return jsonify({'error': str(e)}), 500
