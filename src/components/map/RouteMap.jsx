import React, { useEffect, useRef, useState } from 'react';
import { MapContainer, TileLayer, Polyline, Marker, Popup, useMap } from 'react-leaflet';
import { MapPin, Navigation, CircleDot } from 'lucide-react';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix default marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom marker icons
const createIcon = (color) => new L.DivIcon({
  className: 'custom-marker',
  html: `<div style="background-color: ${color}; width: 24px; height: 24px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.3);"></div>`,
  iconSize: [24, 24],
  iconAnchor: [12, 12],
});

const stopTypeColors = {
  pickup: '#10B981',
  dropoff: '#EF4444',
  stop: '#F59E0B',
};

const stopTypeLabels = {
  pickup: 'עליה',
  dropoff: 'ירידה',
  stop: 'עצירה',
};

function MapUpdater({ center, zoom, bearing }) {
  const map = useMap();
  const mapContainer = useRef(null);
  
  useEffect(() => {
    if (center) {
      map.setView(center, zoom || map.getZoom(), { animate: true, duration: 0.5 });
    }
  }, [center, zoom, map]);

  useEffect(() => {
    if (bearing !== null && bearing !== undefined) {
      const mapContainer = map.getContainer();
      const mapPane = mapContainer.querySelector('.leaflet-map-pane');
      if (mapPane) {
        mapPane.style.transform = `rotate(${-bearing}deg)`;
        mapPane.style.transition = 'transform 0.3s ease-out';
      }
    } else {
      const mapContainer = map.getContainer();
      const mapPane = mapContainer.querySelector('.leaflet-map-pane');
      if (mapPane) {
        mapPane.style.transform = 'rotate(0deg)';
      }
    }
  }, [bearing, map]);
  
  return null;
}

// Simple dot marker - no arrow, no rotation
function CurrentLocationMarker({ position }) {
  if (!position) return null;
  
  const icon = new L.DivIcon({
    className: 'current-location-marker',
    html: `
      <div style="position: relative; width: 24px; height: 24px; display: flex; align-items: center; justify-content: center;">
        <div style="background-color: #3B82F6; width: 16px; height: 16px; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 0 2px #3B82F6, 0 2px 8px rgba(0,0,0,0.3); position: relative; z-index: 2;"></div>
        <div style="position: absolute; top: 0; left: 0; width: 24px; height: 24px; border-radius: 50%; background-color: rgba(59, 130, 246, 0.3); animation: pulse 2s infinite;"></div>
      </div>
    `,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });

  return <Marker position={position} icon={icon} />;
}

// Overlay arrow that sits outside the map (never rotates with map)
function NavigationArrowOverlay({ heading }) {
  const hasHeading = heading !== null && heading !== undefined;
  if (!hasHeading) return null;
  return (
    <div style={{
      position: 'absolute',
      top: '50%',
      left: '50%',
      transform: 'translate(-50%, -50%)',
      zIndex: 1000,
      pointerEvents: 'none',
    }}>
      <svg width="44" height="44" viewBox="0 0 40 40">
        <defs>
          <filter id="arrowGlow">
            <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>
        <circle cx="20" cy="20" r="10" fill="rgba(59, 130, 246, 0.25)"/>
        <path d="M 20 4 L 29 32 L 20 27 L 11 32 Z" fill="#3B82F6" stroke="white" strokeWidth="2.5" filter="url(#arrowGlow)"/>
      </svg>
    </div>
  );
}

export default function RouteMap({ 
  points = [], 
  stops = [], 
  currentLocation = null,
  heading = null,
  center = null,
  zoom = 15,
  showCurrentLocation = true,
  onMapClick = null,
  className = '',
  rotateMap = false
}) {
  const defaultCenter = currentLocation || (points.length > 0 ? [points[0].lat, points[0].lng] : [32.0853, 34.7818]);
  const isRecording = showCurrentLocation && currentLocation !== null;
  
  const polylinePositions = points.map(p => [p.lat, p.lng]);

  return (
    <div className={`relative ${className}`}>
      <style>{`
        @keyframes pulse {
          0% { transform: scale(1); opacity: 1; }
          100% { transform: scale(2); opacity: 0; }
        }
      `}</style>
      <MapContainer
        center={center || defaultCenter}
        zoom={zoom}
        className="w-full h-full rounded-2xl"
        style={{ minHeight: '300px' }}
        onClick={onMapClick}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapUpdater center={center || defaultCenter} zoom={zoom} bearing={rotateMap ? heading : null} />
        
        {/* Route polyline */}
        {polylinePositions.length > 1 && (
          <Polyline
            positions={polylinePositions}
            color="#1E3A5F"
            weight={4}
            opacity={0.8}
          />
        )}
        
        {/* Stops markers */}
        {stops.map((stop, index) => (
          <Marker
            key={stop.id || index}
            position={[stop.lat, stop.lng]}
            icon={createIcon(stopTypeColors[stop.type])}
          >
            <Popup>
              <div className="text-right" dir="rtl">
                <span className="font-bold">{stopTypeLabels[stop.type]}</span>
                {stop.name && <p className="text-sm">{stop.name}</p>}
                {stop.note && <p className="text-xs text-gray-500">{stop.note}</p>}
              </div>
            </Popup>
          </Marker>
        ))}
        
        {/* Current location dot - only when not rotating map */}
        {showCurrentLocation && currentLocation && !rotateMap && (
          <CurrentLocationMarker position={currentLocation} />
        )}
      </MapContainer>

      {/* Arrow overlay - fixed on screen, always pointing UP, never rotates */}
      {rotateMap && showCurrentLocation && currentLocation && (
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          zIndex: 1000,
          pointerEvents: 'none',
        }}>
          <svg width="44" height="44" viewBox="0 0 40 40">
            <defs>
              <filter id="arrowGlow2">
                <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
                <feMerge>
                  <feMergeNode in="coloredBlur"/>
                  <feMergeNode in="SourceGraphic"/>
                </feMerge>
              </filter>
            </defs>
            <circle cx="20" cy="20" r="10" fill="rgba(59, 130, 246, 0.25)"/>
            <path d="M 20 4 L 29 32 L 20 27 L 11 32 Z" fill="#3B82F6" stroke="white" strokeWidth="2.5" filter="url(#arrowGlow2)"/>
          </svg>
        </div>
      )}
    </div>
  );
}