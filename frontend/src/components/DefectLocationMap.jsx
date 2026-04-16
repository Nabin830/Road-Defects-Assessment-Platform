import { MapContainer, TileLayer, Marker } from "react-leaflet";

function DefectLocationMap({ latitude, longitude }) {
  if (latitude == null || longitude == null) {
    return <p>No map location available.</p>;
  }

  const lat = Number(latitude);
  const lng = Number(longitude);

  if (Number.isNaN(lat) || Number.isNaN(lng)) {
    return <p>Invalid map coordinates.</p>;
  }

  return (
    <div style={{ marginTop: "12px" }}>
      <h4 style={{ marginBottom: "8px" }}>Defect Location Map</h4>
      <MapContainer
        center={[lat, lng]}
        zoom={16}
        style={{ height: "250px", width: "100%", borderRadius: "12px" }}
        scrollWheelZoom={false}
      >
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Marker position={[lat, lng]} />
      </MapContainer>
    </div>
  );
}

export default DefectLocationMap;