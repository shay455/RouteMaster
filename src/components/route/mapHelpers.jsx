// Generate Google Maps URL with multiple stops
export function generateGoogleMapsUrl(stops) {
  if (!stops || stops.length === 0) return null;
  
  const origin = `${stops[0].lat},${stops[0].lng}`;
  const destination = stops.length > 1 
    ? `${stops[stops.length - 1].lat},${stops[stops.length - 1].lng}`
    : origin;
  
  // Add waypoints (middle stops)
  const waypoints = stops.slice(1, -1)
    .map(stop => `${stop.lat},${stop.lng}`)
    .join('|');
  
  let url = `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}`;
  
  if (waypoints) {
    url += `&waypoints=${waypoints}`;
  }
  
  return url;
}

// Generate Waze URL with multiple stops (Waze doesn't support waypoints, so we use the first stop)
export function generateWazeUrl(stops) {
  if (!stops || stops.length === 0) return null;
  
  // Waze only supports single destination, so we navigate to first stop
  const firstStop = stops[0];
  return `https://waze.com/ul?ll=${firstStop.lat},${firstStop.lng}&navigate=yes`;
}

// Generate Waze URL for all stops as multiple URLs (to be opened sequentially)
export function generateWazeUrlsForAllStops(stops) {
  if (!stops || stops.length === 0) return [];
  
  return stops.map(stop => ({
    url: `https://waze.com/ul?ll=${stop.lat},${stop.lng}&navigate=yes`,
    name: stop.name || 'תחנה'
  }));
}

// Open external map with all route stops
export function openRouteInExternalMap(stops, app = 'google') {
  if (app === 'google') {
    const url = generateGoogleMapsUrl(stops);
    if (url) window.open(url, '_blank');
  } else if (app === 'waze') {
    // For Waze, open first stop and inform user
    const url = generateWazeUrl(stops);
    if (url) {
      window.open(url, '_blank');
      if (stops.length > 1) {
        alert('Waze לא תומך במסלול עם מספר תחנות. נפתח הניווט לתחנה הראשונה.');
      }
    }
  }
}