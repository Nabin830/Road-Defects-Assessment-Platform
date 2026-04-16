import { useState } from "react";
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from "react-leaflet";

function MapClickHandler({ selectedPosition, setSelectedPosition, setDetectedAddress }) {
  useMapEvents({
    click(e) {
      const lat = e.latlng.lat;
      const lng = e.latlng.lng;

      setSelectedPosition({ lat, lng });

      fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`)
        .then((res) => res.json())
        .then((data) => {
          if (data.display_name) {
            setDetectedAddress(data.display_name);
          }
        })
        .catch((err) => {
          console.error("Reverse geocoding failed:", err);
        });
    },
  });

  return selectedPosition ? (
    <Marker position={[selectedPosition.lat, selectedPosition.lng]} />
  ) : null;
}

function RecenterMap({ selectedPosition }) {
  const map = useMap();

  if (selectedPosition) {
    map.setView([selectedPosition.lat, selectedPosition.lng], 16);
  }

  return null;
}

function LocationPicker({
  selectedPosition,
  setSelectedPosition,
  setDetectedAddress,
}) {
  const [searchText, setSearchText] = useState("");

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;

        setSelectedPosition({ lat, lng });

        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
          );
          const data = await response.json();

          if (data.display_name) {
            setDetectedAddress(data.display_name);
          } else {
            setDetectedAddress("Current location selected");
          }
        } catch (error) {
          console.error("Reverse geocoding failed:", error);
          setDetectedAddress("Current location selected");
        }
      },
      (error) => {
        console.error("Location error:", error);
        alert("Unable to get your current location. Please allow location access or use the map manually.");
      }
    );
  };

  const handleSearchLocation = async () => {
    if (!searchText.trim()) {
      alert("Please enter a street, road, or suburb to search.");
      return;
    }

    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchText)}`
      );
      const data = await response.json();

      if (data.length > 0) {
        const firstResult = data[0];
        const lat = parseFloat(firstResult.lat);
        const lng = parseFloat(firstResult.lon);

        setSelectedPosition({ lat, lng });
        setDetectedAddress(firstResult.display_name);
      } else {
        alert("Location not found. Please try another road or suburb.");
      }
    } catch (error) {
      console.error("Search failed:", error);
      alert("Failed to search location.");
    }
  };

  return (
    <div style={{ marginTop: "12px" }}>
      <div style={{ marginBottom: "12px" }}>
        <button type="button" onClick={handleUseCurrentLocation}>
          Use My Current Location
        </button>
      </div>

      <div className="location-search-row">
        <input
          type="text"
          placeholder="Search street, road, suburb, or postcode"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
        />
        <button type="button" onClick={handleSearchLocation}>
          Search Location
        </button>
      </div>

      <p className="small-text" style={{ marginBottom: "8px" }}>
        You can also click on the map to choose the exact road location.
      </p>

      <MapContainer
        center={selectedPosition ? [selectedPosition.lat, selectedPosition.lng] : [-33.8688, 151.2093]}
        zoom={13}
        className="map-box"
      >
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <RecenterMap selectedPosition={selectedPosition} />

        <MapClickHandler
          selectedPosition={selectedPosition}
          setSelectedPosition={setSelectedPosition}
          setDetectedAddress={setDetectedAddress}
        />
      </MapContainer>

      {selectedPosition && (
        <div style={{ marginTop: "10px" }}>
          <p><strong>Latitude:</strong> {selectedPosition.lat}</p>
          <p><strong>Longitude:</strong> {selectedPosition.lng}</p>
        </div>
      )}
    </div>
  );
}

export default LocationPicker;