from database import db

class RepairUpdate(db.Model):
    __tablename__ = "repair_updates"

    id = db.Column(db.Integer, primary_key=True)
    defect_id = db.Column(db.Integer, nullable=False)
    updated_by = db.Column(db.Integer, nullable=False)
    update_note = db.Column(db.Text, nullable=False)
    repair_status = db.Column(db.String(50), nullable=False)

    def to_dict(self):
        return {
            "id": self.id,
            "defect_id": self.defect_id,
            "updated_by": self.updated_by,
            "update_note": self.update_note,
            "repair_status": self.repair_status
        }