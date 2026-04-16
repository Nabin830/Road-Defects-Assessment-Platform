import { useState } from "react";
import API from "../services/api";
import LocationPicker from "../components/LocationPicker";

function ReportDefect() {
  const user = JSON.parse(localStorage.getItem("user"));

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    location: "",
    defect_type: "",
    severity: "",
  });

  const [selectedPosition, setSelectedPosition] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const setDetectedAddress = (address) => {
    setFormData((prev) => ({
      ...prev,
      location: address,
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    setImageFile(file || null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const payload = new FormData();

      payload.append("title", formData.title);
      payload.append("description", formData.description);
      payload.append("location", formData.location);
      payload.append("defect_type", formData.defect_type);
      payload.append("severity", formData.severity);
      payload.append("reported_by", user.id);

      if (selectedPosition) {
        payload.append("latitude", selectedPosition.lat);
        payload.append("longitude", selectedPosition.lng);
      }

      if (imageFile) {
        payload.append("image", imageFile);
      }

      const response = await API.post("/defects", payload, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      setMessage(response.data.message);

      setFormData({
        title: "",
        description: "",
        location: "",
        defect_type: "",
        severity: "",
      });
      setSelectedPosition(null);
      setImageFile(null);
    } catch (error) {
      console.error(error);
      setMessage(error.response?.data?.message || "Failed to report defect");
    }
  };

  return (
    <div>
      <h1 className="page-title">Report Road Defect</h1>

      <div className="card form-card">
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <input
              type="text"
              name="title"
              placeholder="Defect title"
              value={formData.title}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <textarea
              name="description"
              placeholder="Describe the road defect"
              value={formData.description}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <input
              type="text"
              name="location"
              placeholder="Street address or road name"
              value={formData.location}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <input
              type="text"
              name="defect_type"
              placeholder="Defect type (e.g. pothole, crack)"
              value={formData.defect_type}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <select
              name="severity"
              value={formData.severity}
              onChange={handleChange}
            >
              <option value="">Select severity</option>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>

          <div className="form-group">
            <label style={{ display: "block", marginBottom: "8px" }}>
              Upload defect photo
            </label>
            <input type="file" accept="image/*" onChange={handleImageChange} />
          </div>

          {imageFile && (
            <p className="small-text" style={{ marginBottom: "12px" }}>
              Selected file: {imageFile.name}
            </p>
          )}

          <LocationPicker
            selectedPosition={selectedPosition}
            setSelectedPosition={setSelectedPosition}
            setDetectedAddress={setDetectedAddress}
          />

          <div style={{ marginTop: "16px" }}>
            <button type="submit">Submit Report</button>
          </div>
        </form>

        {message && <p className="status-message">{message}</p>}
      </div>
    </div>
  );
}

export default ReportDefect;