import os
from flask import Flask, jsonify, send_from_directory
from flask_cors import CORS
from flask_jwt_extended import JWTManager

from config import Config
from database import db
from routes import auth_bp, defect_bp

app = Flask(__name__)
app.config.from_object(Config)

# Create upload folder
os.makedirs(app.config["UPLOAD_FOLDER"], exist_ok=True)

# Allow local frontend and deployed Vercel frontend to call this backend
CORS(app, resources={
    r"/api/*": {
        "origins": [
            "http://localhost:5173",
            "https://road-defects-frontend.vercel.app"
        ],
        "methods": ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        "allow_headers": ["Content-Type", "Authorization"]
    },
    r"/uploads/*": {
        "origins": [
            "http://localhost:5173",
            "https://road-defects-frontend.vercel.app"
        ],
        "methods": ["GET", "OPTIONS"],
        "allow_headers": ["Content-Type", "Authorization"]
    }
})

jwt = JWTManager(app)

db.init_app(app)

with app.app_context():
    db.create_all()

app.register_blueprint(auth_bp, url_prefix="/api")
app.register_blueprint(defect_bp, url_prefix="/api")


@app.route("/", methods=["GET"])
def home():
    return "Flask backend is running"


@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({
        "status": "success",
        "message": "Backend is running successfully"
    }), 200


@app.route("/uploads/<filename>")
def uploaded_file(filename):
    return send_from_directory(app.config["UPLOAD_FOLDER"], filename)


if __name__ == "__main__":
    app.run(debug=True)