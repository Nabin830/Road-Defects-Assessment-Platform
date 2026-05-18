import os
import uuid
from flask import Blueprint, request, jsonify, current_app
from werkzeug.utils import secure_filename
from database import db
from models.defect import Defect
from models.repair_update import RepairUpdate
from utils.auth_helpers import role_required

defect_bp = Blueprint("defect", __name__)


@defect_bp.route("/defects", methods=["POST"])
def create_defect():
    title = request.form.get("title")
    description = request.form.get("description")
    location = request.form.get("location")
    defect_type = request.form.get("defect_type")
    severity = request.form.get("severity")
    reported_by = request.form.get("reported_by")
    latitude = request.form.get("latitude")
    longitude = request.form.get("longitude")

    if not title or not description or not defect_type or not severity or not reported_by:
        return jsonify({"message": "Please fill all required fields"}), 400

    if not location and (latitude is None or longitude is None):
        return jsonify({"message": "Please provide either a street address or a map/current location"}), 400

    image_file = request.files.get("image")
    image_filename = None

    if image_file and image_file.filename:
        original_filename = secure_filename(image_file.filename)
        unique_filename = f"{uuid.uuid4().hex}_{original_filename}"

        os.makedirs(current_app.config["UPLOAD_FOLDER"], exist_ok=True)

        upload_path = os.path.join(current_app.config["UPLOAD_FOLDER"], unique_filename)
        image_file.save(upload_path)
        image_filename = unique_filename

    new_defect = Defect(
        title=title,
        description=description,
        location=location if location else "Current location selected",
        defect_type=defect_type,
        severity=severity,
        status="Pending",
        reported_by=int(reported_by),
        latitude=float(latitude) if latitude not in (None, "", "null") else None,
        longitude=float(longitude) if longitude not in (None, "", "null") else None,
        image=image_filename
    )

    db.session.add(new_defect)
    db.session.commit()

    return jsonify({
        "message": "Road defect reported successfully",
        "defect": new_defect.to_dict()
    }), 201


@defect_bp.route("/defects", methods=["GET"])
def get_defects():
    defects = Defect.query.order_by(Defect.id.desc()).all()

    return jsonify({
        "defects": [defect.to_dict() for defect in defects]
    }), 200


@defect_bp.route("/my-defects/<int:user_id>", methods=["GET"])
def get_my_defects(user_id):
    defects = Defect.query.filter_by(reported_by=user_id).order_by(Defect.id.desc()).all()

    return jsonify({
        "defects": [defect.to_dict() for defect in defects]
    }), 200


@defect_bp.route("/defects/<int:defect_id>/status", methods=["PUT"])
@role_required("admin")
def update_defect_status(defect_id):
    data = request.get_json()
    new_status = data.get("status")

    if not new_status:
        return jsonify({"message": "Status is required"}), 400

    defect = Defect.query.get(defect_id)

    if not defect:
        return jsonify({"message": "Defect not found"}), 404

    defect.status = new_status
    db.session.commit()

    return jsonify({
        "message": "Defect status updated successfully",
        "defect": defect.to_dict()
    }), 200


@defect_bp.route("/defects/<int:defect_id>/assign", methods=["PUT"])
@role_required("admin")
def assign_contractor(defect_id):
    data = request.get_json()
    contractor_id = data.get("assigned_to")

    if not contractor_id:
        return jsonify({"message": "Contractor ID is required"}), 400

    defect = Defect.query.get(defect_id)

    if not defect:
        return jsonify({"message": "Defect not found"}), 404

    defect.assigned_to = contractor_id
    db.session.commit()

    return jsonify({
        "message": "Contractor assigned successfully",
        "defect": defect.to_dict()
    }), 200


@defect_bp.route("/assigned-defects/<int:contractor_id>", methods=["GET"])
@role_required("contractor")
def get_assigned_defects(contractor_id):
    defects = Defect.query.filter_by(assigned_to=contractor_id).order_by(Defect.id.desc()).all()

    return jsonify({
        "defects": [defect.to_dict() for defect in defects]
    }), 200


@defect_bp.route("/defects/<int:defect_id>/repair-updates", methods=["POST"])
@role_required("contractor")
def add_repair_update(defect_id):
    data = request.get_json()

    updated_by = data.get("updated_by")
    update_note = data.get("update_note")
    repair_status = data.get("repair_status")

    if not updated_by or not update_note or not repair_status:
        return jsonify({"message": "All fields are required"}), 400

    defect = Defect.query.get(defect_id)

    if not defect:
        return jsonify({"message": "Defect not found"}), 404

    new_update = RepairUpdate(
        defect_id=defect_id,
        updated_by=updated_by,
        update_note=update_note,
        repair_status=repair_status
    )

    defect.status = repair_status

    db.session.add(new_update)
    db.session.commit()

    return jsonify({
        "message": "Repair update added successfully",
        "repair_update": new_update.to_dict(),
        "defect": defect.to_dict()
    }), 201


@defect_bp.route("/defects/<int:defect_id>/repair-updates", methods=["GET"])
def get_repair_updates(defect_id):
    updates = RepairUpdate.query.filter_by(defect_id=defect_id).order_by(RepairUpdate.id.desc()).all()

    return jsonify({
        "repair_updates": [update.to_dict() for update in updates]
    }), 200


@defect_bp.route("/defects/<int:defect_id>", methods=["GET"])
def get_defect_by_id(defect_id):
    defect = Defect.query.get(defect_id)

    if not defect:
        return jsonify({"message": "Defect not found"}), 404

    return jsonify({
        "defect": defect.to_dict()
    }), 200