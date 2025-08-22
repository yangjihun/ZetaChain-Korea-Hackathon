from flask import Blueprint, jsonify, request

api = Blueprint('api', __name__, url_prefix='/api')

@api.route('/test')
def test():
    return jsonify({
        "message": "API test successful",
        "server": "Flask"
    })

@api.route('/data', methods=['POST'])
def handle_data():
    try:
        data = request.get_json()
        return jsonify({
            "message": "Data received",
            "data": data
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 400
