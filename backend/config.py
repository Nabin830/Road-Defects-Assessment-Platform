import os

BASE_DIR = os.path.abspath(os.path.dirname(__file__))


class Config:
    SECRET_KEY = os.environ.get("SECRET_KEY", "supersecretkey")
    JWT_SECRET_KEY = os.environ.get("JWT_SECRET_KEY", "jwt-secret-string")

    # For Vercel demo, use /tmp database.
    # For local development, use backend/database/road_defects.db
    SQLALCHEMY_DATABASE_URI = os.environ.get(
        "DATABASE_URL",
        "sqlite:////tmp/road_defects.db" if os.environ.get("VERCEL") else
        "sqlite:///" + os.path.join(BASE_DIR, "database", "road_defects.db")
    )

    SQLALCHEMY_TRACK_MODIFICATIONS = False

    # For Vercel demo, uploaded files go to /tmp/uploads.
    # For local development, uploaded files go to backend/uploads.
    UPLOAD_FOLDER = (
        "/tmp/uploads" if os.environ.get("VERCEL")
        else os.path.join(BASE_DIR, "uploads")
    )