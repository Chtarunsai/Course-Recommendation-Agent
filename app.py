from flask import Flask, render_template, request, jsonify
from data.courses_db import COURSES
from data.career_roles import CAREER_ROLES
from data.sample_prompts import SAMPLE_PROMPTS
from services.recommendation_engine import get_recommendations, generate_roadmap_phases
from services.ai_advisor import generate_ai_advisor_response
from services.crypto_vault import verify_encrypted_payload

app = Flask(__name__, static_folder='static', template_folder='templates')

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/courses', methods=['GET'])
def get_courses():
    return jsonify({
        'status': 'success',
        'courses': COURSES,
        'careerRoles': CAREER_ROLES,
        'samplePrompts': SAMPLE_PROMPTS
    })

@app.route('/api/recommend', methods=['POST'])
def recommend():
    try:
        data = request.get_json() or {}
        diagnostic_input = {
            'targetRole': data.get('targetRole'),
            'userSkills': data.get('userSkills', {}),
            'weeklyHours': data.get('weeklyHours', 10),
            'budgetPreference': data.get('budgetPreference', 'Any'),
            'learningStyle': data.get('learningStyle', 'Any'),
            'promptQuery': data.get('promptQuery', '')
        }

        recommendations = get_recommendations(diagnostic_input)
        roadmap = generate_roadmap_phases(diagnostic_input.get('targetRole'), recommendations)

        return jsonify({
            'status': 'success',
            'recommendations': recommendations,
            'roadmap': roadmap
        })
    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 500

@app.route('/api/advisor', methods=['POST'])
def advisor():
    try:
        data = request.get_json() or {}
        user_query = data.get('userQuery', '')
        target_role = data.get('targetRole')
        student_profile = data.get('studentProfile')

        if not user_query:
            return jsonify({'status': 'error', 'message': 'Missing userQuery'}), 400

        advisor_response = generate_ai_advisor_response(user_query, target_role, student_profile)
        return jsonify({
            'status': 'success',
            'response': advisor_response
        })
    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 500

@app.route('/api/vault/verify', methods=['POST'])
def verify_vault():
    try:
        data = request.get_json() or {}
        payload = data.get('encryptedPayload', {})
        result = verify_encrypted_payload(payload)
        return jsonify({'status': 'success', 'verification': result})
    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 500

if __name__ == '__main__':
    print("CoursePulse AI - Running Flask Server on http://127.0.0.1:5000")
    app.run(host='0.0.0.0', port=5000, debug=True)
