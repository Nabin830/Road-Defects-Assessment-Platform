import { useState } from "react";
import ImageModal from "./ImageModal";

function ClickableDefectImage({ image }) {
  const [open, setOpen] = useState(false);

  if (!image) return null;

  const imageUrl = `http://127.0.0.1:5000/uploads/${image}`;

  return (
    <>
      <div style={{ margin: "12px 0" }}>
        <img
          src={imageUrl}
          alt="Reported road defect"
          onClick={() => setOpen(true)}
          style={{
            width: "100%",
            maxHeight: "300px",
            objectFit: "cover",
            borderRadius: "12px",
            border: "1px solid #334155",
            cursor: "pointer",
          }}
        />
        <p className="small-text" style={{ marginTop: "6px" }}>
          Click image to view full size
        </p>
      </div>

      {open && <ImageModal imageUrl={imageUrl} onClose={() => setOpen(false)} />}
    </>
  );
}

export default ClickableDefectImage;