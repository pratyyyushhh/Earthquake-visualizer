import React, { useEffect, useState, useMemo } from "react";
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
  useMap,
  Marker,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";

const USGS_URL =
  "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson";

// Color by magnitude
function colorForMag(m) {
  if (m >= 6) return "#800026";
  if (m >= 5) return "#BD0026";
  if (m >= 4) return "#E31A1C";
  if (m >= 3) return "#FC4E2A";
  if (m >= 2) return "#FD8D3C";
  if (m >= 1) return "#FEB24C";
  return "#FED976";
}

// Helper to fly map
function FlyToLocation({ location }) {
  const map = useMap();
  useEffect(() => {
    if (location) {
      map.flyTo([location.lat, location.lon], 6, { duration: 2 });
    }
  }, [location, map]);
  return null;
}

export default function App() {
  const [features, setFeatures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [minMag, setMinMag] = useState(0);
  const [autoFit, setAutoFit] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [darkMode, setDarkMode] = useState(true);

  // Search state
  const [searchQuery, setSearchQuery] = useState("");
  const [searchLocation, setSearchLocation] = useState(null);
  const [flyTo, setFlyTo] = useState(null);

  // THEME
  const theme = darkMode
    ? {
        bg: "#0f172a",
        text: "#f1f5f9",
        card: "rgba(30,41,59,0.95)",
        border: "#334155",
        footerBg: "#1e293b",
        accent: "#06b6d4",
      }
    : {
        bg: "#f8fafc",
        text: "#0f172a",
        card: "rgba(255,255,255,0.95)",
        border: "#cbd5e1",
        footerBg: "#e2e8f0",
        accent: "#0ea5e9",
      };

  // Fetch earthquakes
  async function fetchData(signal) {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(USGS_URL, { signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setFeatures(data.features || []);
      setLastUpdated(new Date());
    } catch (err) {
      if (err.name !== "AbortError") setError(err.message || String(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    fetchData(controller.signal);
    return () => controller.abort();
  }, []);

  // Filtered earthquakes
  const filtered = useMemo(
    () =>
      features.filter((f) => {
        const mag = f?.properties?.mag;
        return typeof mag === "number" && mag >= minMag && f.geometry?.coordinates;
      }),
    [features, minMag]
  );

  // Top earthquakes sorted by magnitude
  const topQuakes = [...filtered]
    .sort((a, b) => b.properties.mag - a.properties.mag)
    .slice(0, 10);

  // Search function
  async function handleSearch(e) {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
          searchQuery
        )}`
      );
      const data = await res.json();
      if (data && data.length > 0) {
        setSearchLocation({ lat: parseFloat(data[0].lat), lon: parseFloat(data[0].lon) });
      } else {
        alert("City not found. Try another.");
      }
    } catch (err) {
      console.error(err);
      alert("Error searching city.");
    }
  }

  return (
    <div
      style={{
        fontFamily: "Inter, system-ui, sans-serif",
        height: "100vh",
        display: "flex",
        background: theme.bg,
        color: theme.text,
        transition: "0.3s",
      }}
    >
      {/* Sidebar */}
      <aside
        style={{
          width: "280px",
          background: theme.card,
          borderRight: `1px solid ${theme.border}`,
          padding: "12px",
          overflowY: "auto",
        }}
      >
        <h3 style={{ marginBottom: 10 }}>🌋 Top Earthquakes</h3>
        {topQuakes.map((q) => {
          const { mag, place, time } = q.properties;
          const [lon, lat] = q.geometry.coordinates;
          return (
            <div
              key={q.id}
              onClick={() => setFlyTo({ lat, lon })}
              style={{
                padding: "8px",
                marginBottom: 6,
                borderRadius: 6,
                cursor: "pointer",
                background: darkMode ? "#1e293b" : "#f1f5f9",
              }}
            >
              <div style={{ fontWeight: 600 }}>{place || "Unknown"}</div>
              <div>Mag: {mag}</div>
              <div style={{ fontSize: 12, opacity: 0.8 }}>
                {new Date(time).toLocaleString()}
              </div>
            </div>
          );
        })}
      </aside>

      {/* Main content */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        {/* Header */}
        <header
          style={{
            padding: "12px 16px",
            display: "flex",
            alignItems: "center",
            gap: 12,
            background: theme.bg,
            borderBottom: `1px solid ${theme.border}`,
          }}
        >
          <div style={{ fontSize: 18, fontWeight: 700 }}>
            🌍 Earthquake Visualizer
          </div>

          {/* Search */}
          <form
            onSubmit={handleSearch}
            style={{ display: "flex", gap: 6, marginLeft: 20 }}
          >
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search city..."
              style={{
                padding: "6px 10px",
                borderRadius: 6,
                border: `1px solid ${theme.border}`,
                background: theme.card,
                color: theme.text,
              }}
            />
            <button
              type="submit"
              style={{
                padding: "6px 10px",
                borderRadius: 6,
                border: "none",
                background: theme.accent,
                color: "white",
                cursor: "pointer",
              }}
            >
              🔍
            </button>
          </form>

          <div style={{ marginLeft: "auto", display: "flex", gap: 8 }}>
            <label style={{ fontSize: 13 }}>
              Min mag:
              <input
                type="range"
                min={0}
                max={7}
                step={0.1}
                value={minMag}
                onChange={(e) => setMinMag(Number(e.target.value))}
                style={{ marginLeft: 8 }}
              />
              <span style={{ marginLeft: 8 }}>{minMag}</span>
            </label>

            <button
              onClick={() => {
                const controller = new AbortController();
                fetchData(controller.signal);
              }}
              style={{
                padding: "6px 10px",
                borderRadius: 6,
                border: "none",
                background: theme.accent,
                color: "white",
                cursor: "pointer",
              }}
            >
              Refresh
            </button>

            <label>
              <input
                type="checkbox"
                checked={autoFit}
                onChange={(e) => setAutoFit(e.target.checked)}
              />{" "}
              Auto-fit
            </label>

            <button
              onClick={() => setDarkMode((d) => !d)}
              style={{
                padding: "6px 10px",
                borderRadius: 6,
                background: theme.card,
                border: `1px solid ${theme.border}`,
                cursor: "pointer",
                color: theme.text,
              }}
            >
              {darkMode ? "☀️ Light" : "🌙 Dark"}
            </button>
          </div>
        </header>

        {/* Map */}
        <main style={{ flex: 1, position: "relative" }}>
          <MapContainer
            center={[20, 0]}
            zoom={2}
            style={{ height: "100%", width: "100%" }}
            scrollWheelZoom
          >
            <TileLayer
              url={
                darkMode
                  ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                  : "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              }
            />

            {searchLocation && (
              <>
                <FlyToLocation location={searchLocation} />
                <Marker position={[searchLocation.lat, searchLocation.lon]} />
              </>
            )}

            {flyTo && <FlyToLocation location={flyTo} />}

            {filtered.map((f) => {
              const props = f.properties || {};
              const [lon, lat, depth] = f.geometry.coordinates || [];
              const mag = props.mag;
              if (!lat || !lon || !mag) return null;

              return (
                <CircleMarker
                  key={f.id}
                  center={[lat, lon]}
                  radius={Math.max(4, mag * 4)}
                  pathOptions={{
                    color: colorForMag(mag),
                    fillColor: colorForMag(mag),
                    fillOpacity: 0.7,
                  }}
                >
                  <Popup>
                    <div>
                      <b>{props.place || "Unknown location"}</b>
                      <br />
                      Mag: {mag} | Depth: {depth} km
                      <br />
                      {props.time && new Date(props.time).toLocaleString()}
                    </div>
                  </Popup>
                </CircleMarker>
              );
            })}
          </MapContainer>
        </main>
      </div>
    </div>
  );
}
