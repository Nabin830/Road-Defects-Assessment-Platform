function ImageModal({ imageUrl, onClose }) {
  if (!imageUrl) return null;

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(0, 0, 0, 0.85)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 9999,
        padding: "20px",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          position: "relative",
          maxWidth: "95vw",
          maxHeight: "95vh",
        }}
      >
        <button
          onClick={onClose}
          style={{
            position: "absolute",
            top: "-10px",
            right: "-10px",
            width: "40px",
            height: "40px",
            borderRadius: "50%",
            border: "none",
            background: "#7c3aed",
            color: "white",
            fontSize: "18px",
            cursor: "pointer",
            zIndex: 2,
          }}
        >
          ×
        </button>

        <img
          src={imageUrl}
          alt="Full defect"
          style={{
            maxWidth: "95vw",
            maxHeight: "95vh",
            borderRadius: "12px",
            display: "block",
          }}
        />
      </div>
    </div>
  );
}

export default ImageModal;