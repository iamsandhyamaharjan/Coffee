// src/components/Map.jsx
import { MapContainer, TileLayer, Marker, Popup, Circle, Polyline, useMap } from "react-leaflet";
import { useEffect, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import axios from "axios"
// Fix default Leaflet marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// User location icon (blue marker)
const userIcon = new L.Icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  shadowSize: [41, 41],
});

// Red cafe icon
const cafeIcon = new L.Icon({
  iconUrl: "https://www.svgrepo.com/show/493206/coffee.svg",
  iconSize: [35, 35],
  iconAnchor: [17, 35],
  popupAnchor: [0, -28],
});

// Helper component to change map view dynamically
function ChangeMapView({ center, zoom }) {
  const map = useMap();
  map.setView(center, zoom);
  return null;
}

function Map({ filter, cafes, setCafes, selectedCafe, setSelectedCafe }) {
  const [position, setPosition] = useState([27.7172, 85.3240]); // default Kathmandu
  const [route, setRoute] = useState(null);
  const [distance, setDistance] = useState(null); // in meters
  const [duration, setDuration] = useState(null); // in seconds
  const [loading, setLoading] = useState(false);

  const ORS_API_KEY = "eyJvcmciOiI1YjNjZTM1OTc4NTExMTAwMDFjZjYyNDgiLCJpZCI6Ijc0OWZjOWQ3MWIzYTQzMDRiNTAyZTI0MzY0MDMzYzcyIiwiaCI6Im11cm11cjY0In0="; // Replace with your free ORS API key

  // Fetch route using ORS API
  const fetchRoute = async (from, to) => {
    try {
      const res = await fetch(
        `https://api.openrouteservice.org/v2/directions/driving-car?api_key=${ORS_API_KEY}&start=${from[1]},${from[0]}&end=${to[1]},${to[0]}`
      );
      const data = await res.json();
      const coords = data.features[0].geometry.coordinates.map((c) => [c[1], c[0]]);
      setRoute(coords);
      setDistance(data.features[0].properties.summary.distance); // meters
      setDuration(data.features[0].properties.summary.duration); // seconds
    } catch (err) {
      console.error("Error fetching route:", err);
    }
  };

  
  // Get user location + fetch cafes
  useEffect(() => {
    navigator.geolocation.getCurrentPosition((pos) => {
      const lat = pos.coords.latitude;
      const lng = pos.coords.longitude;
      setPosition([lat, lng]);

      setLoading(true);
      fetch(`http://127.0.0.1:8000/api/coffee_shops/?lat=${lat}&lng=${lng}`)
        .then((res) => res.json())
        .then((data) => setCafes(data.shops))
        .catch((err) => console.error("Error fetching cafes:", err))
        .finally(() => setLoading(false));
    });
  }, []);

  return (
    <div className="w-full h-full rounded shadow relative">
      {loading && (
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white p-2 rounded shadow">
          Loading cafes... ☕
        </div>
      )}

      <MapContainer
        key={position.toString()}
        center={selectedCafe ? [selectedCafe.lat, selectedCafe.lng] : position}
        zoom={14}
        className="h-full w-full rounded"
      >
        <TileLayer
          attribution="© OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* User marker */}
        <Marker position={position} icon={userIcon}>
          <Popup>You are here 📍</Popup>
        </Marker>

        {/* Circle around user */}
        <Circle
          center={position}
          radius={500} // 500m
          pathOptions={{ color: "blue", fillColor: "blue", fillOpacity: 0.1 }}
        />

        {/* Cafe markers */}
        {cafes
          .filter((cafe) =>
            cafe.name.toLowerCase().includes(filter.toLowerCase())
          )
          .map((cafe, index) => (
            <Marker
              key={index}
              position={[cafe.lat, cafe.lng]}
              icon={cafeIcon}
              eventHandlers={{
                click: () => {
                  setSelectedCafe(cafe);
                  fetchRoute(position, [cafe.lat, cafe.lng]);
                },
              }}
            >
              <Popup>
                ☕ {cafe.name || "Unnamed Cafe"}
                <br />
                {distance && duration && selectedCafe?.lat === cafe.lat && (
                  <>
                    Distance: {(distance / 1000).toFixed(2)} km <br />
                    ETA: {Math.ceil(duration / 60)} mins
                  </>
                )}
              </Popup>
            </Marker>
          ))}

        {/* Zoom + circle around selected cafe */}
        {selectedCafe && (
          <>
            <ChangeMapView center={[selectedCafe.lat, selectedCafe.lng]} zoom={17} />
            <Circle
              center={[selectedCafe.lat, selectedCafe.lng]}
              radius={300}
              pathOptions={{ color: "red", fillColor: "red", fillOpacity: 0.1 }}
            />
          </>
        )}

        {/* Route line */}
        {route && <Polyline positions={route} color="blue" />}
      </MapContainer>
    </div>
  );
}

export default Map;