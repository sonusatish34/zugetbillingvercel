"use client";
import React, { useState, useCallback, useRef, useEffect } from 'react';
import { GoogleMap, useJsApiLoader, DrawingManagerF, PolygonF } from '@react-google-maps/api';

const containerStyle = { width: '100%', height: '600px' };
const center = { lat: 17.4078, lng: 78.6023 };
const libraries = ['drawing'];

function DeliveryZoneMap() {
  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: 'AIzaSyCAZmk-lXeb9OA1ebQIvgfUvE2a-3BfN40', // Replace with actual key safely
    libraries: libraries
  });

  const [map, setMap] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [polygonCoords, setPolygonCoords] = useState(null);
  const [activeZone, setActiveZone] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const onLoad = useCallback(function callback(mapInstance) {
    setMap(mapInstance);
  }, []);

  // 1. Fetch suggestions as user types from OpenStreetMap Nominatim
  const handleInputChange = async (e) => {
    const value = e.target.value;
    setSearchQuery(value);

    if (value.length > 3) {
      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(value)}&addressdetails=1&limit=5`);
        const data = await res.json();
        setSuggestions(data);
      } catch (err) {
        console.error("Error fetching location suggestions:", err);
      }
    } else {
      setSuggestions([]);
    }
  };

  // 2. When user clicks "Add Area" from your custom dropdown lists
  const handleSelectArea = async (item) => {
    setSuggestions([]);
    setSearchQuery(item.display_name);

    try {
      // Fetch full details including geojson geometry for the boundary polygon
      const res = await fetch(`https://nominatim.openstreetmap.org/search?polygon_geojson=1&format=json&osm_id=${item.osm_id}&osm_type=${item.osm_type}`);
      const data = await res.json();

      if (data && data[0] && data[0].geojson) {
        const geojson = data[0].geojson;
        let coords = [];

        // Normalize Polygon vs MultiPolygon coordinates structure
        if (geojson.type === "Polygon") {
          coords = geojson.coordinates[0].map(([lng, lat]) => ({ lat, lng }));
        } else if (geojson.type === "MultiPolygon") {
          coords = geojson.coordinates[0][0].map(([lng, lat]) => ({ lat, lng }));
        }

        if (coords.length > 0) {
          setPolygonCoords(coords);

          // Center map around the newly found area
          if (map) {
            map.panTo({ lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) });
            map.setZoom(14);
          }

          // Format for your database API payload schema
          const payloadCoords = coords.map(c => ({ lat: c.lat, long: c.lng }));
          setActiveZone({
            zone_name: item.display_name.split(',')[0], // Primary name e.g., "Madhapur"
            zone_type: "violet",
            zone_lat_long: payloadCoords
          });
          setIsModalOpen(true);
        } else {
          alert("Could not extract boundary coordinates for this specific area.");
        }
      }
    } catch (err) {
      console.error("Error fetching boundary polygon:", err);
    }
  };

  const saveZone = async () => {
  if (!activeZone.zone_name) return alert("Please enter a zone name");
  setLoading(true);

  const payload = {
    app_user_id: 85,
    zone_name: activeZone.zone_name,
    zone_lat_long: activeZone.zone_lat_long,
    zone_type: activeZone.zone_type
  };

  try {
    const response = await fetch('https://dev.zuget.com/admin/add-zone', {
      method: 'POST',
      headers: { 
        'accept': 'application/json',
        'Content-Type': 'application/json',
        'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyX3Bob25lIjoiOTc4ODkzNjYxNCJ9.RcMxNWXqsNknXJPRdkKZ4GqcuI3ZuBptl3DbG20mSgw' 
      },
      body: JSON.stringify(payload)
    });

    // Optional but highly recommended: catch server errors (like 401 Unauthorized or 400 Bad Request)
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    
    // Note: Verify if your API specifically returns { status: "success" }. 
    // If it just returns the data or a different structure, adjust this condition.
    if (result.status === "success" || response.status === 200) {
      alert("Zone Stored successfully!!");
      setIsModalOpen(false);
    }
  } catch (error) {
    console.error("Save Error:", error);
    alert("Failed to save zone. Please check the logs.");
  } finally {
    setLoading(false);
  }
};
  const [zonesData,setZonesData] = useState([]);
  useEffect(() => {
    async function fetchZones(params) {
      const myHeaders = new Headers();
      myHeaders.append("accept", "application/json");
      myHeaders.append("Authorization", "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyX3Bob25lIjoiNzk4OTAzMDc0MSJ9.ZXYVhHb5N3ZQA7Y4Ph57lwtQ2_SLOAtUuMlUCekDas4");

      const requestOptions = {
        method: "GET",
        headers: myHeaders,
        redirect: "follow"
      };

      fetch("https://dev.zuget.com/admin/zones", requestOptions)
        .then((response) => response.json())
        .then((result) => setZonesData(result))
        .catch((error) => console.error(error));
    }
    fetchZones()
  }, [])

  return isLoaded ? (
    <div>
      <div className="relative w-full rounded-2xl overflow-hidden shadow-lg border bg-white">
        {/* Search Bar Overlay with Suggestions matching your UI template */}
        <div className="absolute top-6 left-1/2 -translate-x-1/2 z-10 w-full max-w-xl px-4">
          <div className="bg-white rounded-xl shadow-xl border border-gray-100 p-4 flex items-center">
            <span className="mr-2 text-gray-400">🔍</span>
            <input
              type="text"
              placeholder="Search by Area (e.g., Madhapur)"
              className="w-full outline-none text-sm font-medium"
              value={searchQuery}
              onChange={handleInputChange}
            />
          </div>

          {/* Custom Auto-complete matching UI dropdown */}
          {suggestions.length > 0 && (
            <div className="bg-white rounded-xl shadow-2xl border border-gray-100 mt-2 max-h-60 overflow-y-auto">
              {suggestions.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between p-4 hover:bg-gray-50 border-b last:border-0 border-gray-100">
                  <span className="text-sm font-medium text-gray-700 truncate mr-4">{item.display_name}</span>
                  <button
                    onClick={() => handleSelectArea(item)}
                    className="bg-white border border-purple-400 text-purple-600 px-4 py-1.5 rounded-xl text-xs font-bold hover:bg-purple-50 shrink-0"
                  >
                    Add Area
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className='h-[600px]'>
          <GoogleMap
            mapContainerStyle={containerStyle}
            center={center}
            zoom={13}
            onLoad={onLoad}
          >
            {/* Render the dynamically searched boundary area */}
            {polygonCoords && (
              <PolygonF
                paths={polygonCoords}
                options={{
                  fillColor: activeZone?.zone_type === 'red' ? '#ef4444' : activeZone?.zone_type === 'orange' ? '#f97316' : '#8b5cf6',
                  fillOpacity: 0.3,
                  strokeWeight: 2,
                  editable: true,
                  draggable: true
                }}
              />
            )}

            <DrawingManagerF
              onPolygonComplete={(poly) => {
                const path = poly.getPath();
                const coords = [];
                for (let i = 0; i < path.getLength(); i++) {
                  coords.push({ lat: path.getAt(i).lat(), long: path.getAt(i).lng() });
                }
                setActiveZone({ zone_name: "", zone_type: "violet", zone_lat_long: coords });
                setIsModalOpen(true);
              }}
              options={{
                drawingControl: true,
                drawingControlOptions: {
                  position: window.google.maps.ControlPosition.TOP_RIGHT,
                  drawingModes: [window.google.maps.drawing.OverlayType.POLYGON],
                }
              }}
            />
          </GoogleMap>

          {/* Modal Block */}
          {isModalOpen && (
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 w-[90%] max-w-2xl bg-white rounded-3xl shadow-2xl p-8 border border-gray-100">
              <h2 className="text-xl font-bold mb-6 text-gray-800">Add Details</h2>
              <div className="grid grid-cols-2 gap-8 mb-8">
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Zone Name *</label>
                  <input
                    className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl outline-none"
                    value={activeZone.zone_name}
                    onChange={(e) => setActiveZone({ ...activeZone, zone_name: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Select Zone Type *</label>
                  <select
                    className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl outline-none"
                    value={activeZone.zone_type}
                    onChange={(e) => setActiveZone({ ...activeZone, zone_type: e.target.value })}
                  >
                    <option value="red">Red Type (High Demand)</option>
                    <option value="orange">Orange Zone (Normal)</option>
                    <option value="violet">Violet Type (Least)</option>
                  </select>
                </div>
              </div>
              <div className="flex items-center justify-between border-t pt-6">
                <button onClick={saveZone} disabled={loading} className="bg-indigo-600 text-white px-10 py-4 rounded-2xl font-bold">
                  {loading ? "Saving..." : "Add Area Zone"}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* <p className='bg-red-600'>klkl</p> */}
      </div>
      <p className='py-5 bg-or'>Area Names</p>
      <ul className='flex flex-wrap gap-4'>
        {zonesData?.data?.map((item,index)=>(
          <li className={`border text-ce rounded-lg bg-${item.zone_type}-300 text-black p-1 w-44 text-center` }key={index}>{item.zone_name}</li>
        ))}
        
      </ul>
    </div>
  ) : <div className="text-center py-20">Loading Delivery Dashboard...</div>;
}

export default React.memo(DeliveryZoneMap);