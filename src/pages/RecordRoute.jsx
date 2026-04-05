import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import RouteMap from '@/components/map/RouteMap';
import RecordingStatus from '@/components/recording/RecordingStatus';
import RecordingControls from '@/components/recording/RecordingControls';
import AddStopSheet from '@/components/recording/AddStopSheet';
import RecordingPiP from '@/components/recording/RecordingPiP';
import { motion } from 'framer-motion';
import { createPageUrl } from '@/utils';

const MIN_SECONDS = 4;
const MIN_METERS = 15;

function haversineMeters(a, b) {
  const R = 6371000;
  const toRad = x => x * Math.PI / 180;
  const dLat = toRad(b[0] - a[0]);
  const dLng = toRad(b[1] - a[1]);
  const s1 = Math.sin(dLat/2), s2 = Math.sin(dLng/2);
  const q = s1*s1 + Math.cos(toRad(a[0]))*Math.cos(toRad(b[0]))*s2*s2;
  return 2 * R * Math.asin(Math.sqrt(q));
}

function generateShareCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

export default function RecordRoute() {
  const navigate = useNavigate();
  const [routeId, setRouteId] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [duration, setDuration] = useState(0);
  const [points, setPoints] = useState([]);
  const [stops, setStops] = useState([]);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [showAddStop, setShowAddStop] = useState(false);
  const [locationError, setLocationError] = useState(null);
  const [locationPermissionAsked, setLocationPermissionAsked] = useState(false);
  const [heading, setHeading] = useState(0);
  
  const watchIdRef = useRef(null);
  const lastSavedRef = useRef({ point: null, ts: 0 });
  const timerRef = useRef(null);
  const wakeLockRef = useRef(null);

  // Duration timer
  useEffect(() => {
    if (isRecording && !isPaused) {
      timerRef.current = setInterval(() => {
        setDuration(d => d + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRecording, isPaused]);

  // Request location permission
  const requestLocation = async () => {
    console.log('🔍 requestLocation called');
    if (!navigator.geolocation) {
      console.log('❌ Geolocation not supported');
      setLocationError('הדפדפן לא תומך ב-GPS');
      return;
    }

    setLocationPermissionAsked(true);
    setLocationError(null);
    console.log('📍 Requesting location permission...');

    // First, request permission explicitly with getCurrentPosition
    try {
      console.log('🔄 Calling getCurrentPosition...');
      const position = await new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0
        });
      });
      
      const loc = [position.coords.latitude, position.coords.longitude];
      setCurrentLocation(loc);
      console.log('✅ Initial location received:', loc);
      console.log('📊 Accuracy:', position.coords.accuracy, 'meters');
      
      // Now start watching
      console.log('👀 Starting watchPosition...');
      watchIdRef.current = navigator.geolocation.watchPosition(
        (pos) => {
          const newLoc = [pos.coords.latitude, pos.coords.longitude];
          setCurrentLocation(newLoc);
          setLocationError(null);
          if (pos.coords.heading !== null && pos.coords.heading !== undefined) {
            setHeading(pos.coords.heading);
          }
          console.log('🔄 Location update:', newLoc, 'Accuracy:', pos.coords.accuracy, 'Heading:', pos.coords.heading);
        },
        (err) => {
          console.error('⚠️ Watch location error:', err, 'Code:', err.code, 'Message:', err.message);
        },
        { enableHighAccuracy: true, maximumAge: 5000, timeout: 10000 }
      );
      console.log('✅ watchPosition started with ID:', watchIdRef.current);
    } catch (err) {
      console.error('❌ Location error:', err);
      console.error('Error code:', err.code, 'Message:', err.message);
      if (err.code === 1) {
        console.log('🚫 User denied permission');
        setLocationError('יש לאשר גישה למיקום בהגדרות הדפדפן');
      } else if (err.code === 2) {
        console.log('📡 Position unavailable');
        setLocationError('לא ניתן לקבל מיקום. בדוק GPS/Wi-Fi');
      } else if (err.code === 3) {
        console.log('⏱️ Timeout');
        setLocationError('זמן המתנה למיקום פג. נסה שוב');
      } else {
        console.log('❓ Unknown error');
        setLocationError('שגיאה בקבלת מיקום. נסה שוב');
      }
    }
  };

  // Wake Lock management
  const requestWakeLock = async () => {
    try {
      if ('wakeLock' in navigator) {
        wakeLockRef.current = await navigator.wakeLock.request('screen');
        console.log('✅ Wake Lock activated');
        
        wakeLockRef.current.addEventListener('release', () => {
          console.log('⚠️ Wake Lock released');
        });
      } else {
        console.log('⚠️ Wake Lock not supported - screen may turn off');
      }
    } catch (err) {
      console.error('❌ Wake Lock error:', err.name, err.message);
    }
  };

  const releaseWakeLock = async () => {
    if (wakeLockRef.current) {
      try {
        await wakeLockRef.current.release();
        wakeLockRef.current = null;
        console.log('Wake Lock manually released');
      } catch (err) {
        console.error('Error releasing Wake Lock:', err);
      }
    }
  };

  // Re-acquire Wake Lock when page becomes visible again
  const handleVisibilityChange = async () => {
    if (document.visibilityState === 'visible' && isRecording && wakeLockRef.current === null) {
      console.log('🔄 Page visible again, re-acquiring Wake Lock');
      await requestWakeLock();
    }
  };

  // Watch position on mount
  useEffect(() => {
    requestLocation();
    return () => {
      if (watchIdRef.current) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
      releaseWakeLock();
    };
  }, []);

  // Handle visibility change to re-acquire Wake Lock
  useEffect(() => {
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [isRecording]);

  // Save points with sampling logic
  useEffect(() => {
    if (!isRecording || isPaused || !currentLocation) return;
    if (!routeId || routeId === null) return;

    const now = Date.now();
    const lastPoint = lastSavedRef.current.point;
    const lastTs = lastSavedRef.current.ts;

    const secondsOk = (now - lastTs) >= MIN_SECONDS * 1000;
    const metersOk = lastPoint ? haversineMeters(lastPoint, currentLocation) >= MIN_METERS : true;

    if (secondsOk || metersOk) {
      savePoint(currentLocation, now);
    }
  }, [currentLocation, isRecording, isPaused, routeId]);

  const savePoint = async (loc, ts) => {
    if (!routeId) return;
    
    const point = {
      route_id: routeId,
      lat: loc[0],
      lng: loc[1],
      timestamp: ts,
      accuracy: null,
      is_important: false
    };
    
    await base44.entities.RoutePoint.create(point);
    setPoints(prev => {
      const newPoints = [...prev, point];
      // Update route total_points with correct count
      base44.entities.Route.update(routeId, { total_points: newPoints.length });
      return newPoints;
    });
    lastSavedRef.current = { point: loc, ts };
  };

  const handleStart = async () => {
    console.log('Start button clicked!');
    console.log('Current location:', currentLocation);
    
    // Request location again if not available
    if (!currentLocation) {
      console.log('No location, requesting...');
      requestLocation();
      return;
    }
    
    try {
      // Request Wake Lock to keep screen on
      await requestWakeLock();
      
      const shareCode = generateShareCode();
      console.log('Creating route with code:', shareCode);
      
      const route = await base44.entities.Route.create({
        name: `מסלול ${new Date().toLocaleDateString('he-IL')}`,
        share_code: shareCode,
        status: 'recording',
        start_time: new Date().toISOString(),
        total_points: 0,
        total_stops: 0
      });
      
      console.log('Route created:', route.id);
      setRouteId(route.id);
      setIsRecording(true);
      setIsPaused(false);
      
      // Save first point immediately
      if (currentLocation) {
        await savePoint(currentLocation, Date.now());
      }
    } catch (error) {
      console.error('Error starting route:', error);
      alert('שגיאה בהתחלת ההקלטה: ' + error.message);
    }
  };

  const handlePause = () => setIsPaused(true);
  const handleResume = () => setIsPaused(false);

  const handleStop = async () => {
    setIsRecording(false);
    setIsPaused(false);
    
    // Release Wake Lock when stopping
    await releaseWakeLock();
    
    if (routeId) {
      await base44.entities.Route.update(routeId, {
        status: 'completed',
        end_time: new Date().toISOString()
      });
      navigate(createPageUrl('RouteComplete') + `?id=${routeId}`);
    }
  };

  const handleAddStop = async (stopData) => {
    if (!routeId) return;
    
    const stop = await base44.entities.Stop.create({
      ...stopData,
      route_id: routeId,
      order_index: stops.length
    });
    
    setStops(prev => {
      const newStops = [...prev, stop];
      // Update route total_stops with correct count
      base44.entities.Route.update(routeId, { total_stops: newStops.length });
      return newStops;
    });
  };

  const handleMarkImportant = async () => {
    if (!currentLocation) return;
    if (!routeId || routeId === null) return;
    
    const point = {
      route_id: routeId,
      lat: currentLocation[0],
      lng: currentLocation[1],
      timestamp: Date.now(),
      is_important: true
    };
    
    await base44.entities.RoutePoint.create(point);
    setPoints(prev => [...prev, point]);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-100 to-slate-200 flex flex-col" dir="rtl">
      {/* Map */}
      <div className="flex-1 relative">
        <RouteMap
          points={points}
          stops={stops}
          currentLocation={currentLocation}
          heading={heading}
          showCurrentLocation={true}
          rotateMap={false}
          className="absolute inset-0"
        />
        
        {/* Location Permission/Error */}
        {!currentLocation && !locationError && locationPermissionAsked && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute top-4 left-4 right-4 bg-blue-500 text-white px-4 py-3 rounded-xl shadow-lg text-center"
          >
            <p className="font-semibold mb-1">מחפש מיקום...</p>
            <p className="text-sm text-blue-100">אנא אשר גישה למיקום בדפדפן</p>
          </motion.div>
        )}
        
        {locationError && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute top-4 left-4 right-4 bg-red-500 text-white px-4 py-4 rounded-xl shadow-lg"
            dir="rtl"
          >
            <p className="font-semibold mb-2">{locationError}</p>
            <button
              onClick={requestLocation}
              className="w-full bg-white text-red-600 font-bold py-2 px-4 rounded-lg mt-2"
            >
              נסה שוב
            </button>
          </motion.div>
        )}
        
        {/* Keep Screen On Notice */}
        {isRecording && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="absolute bottom-4 left-4 right-4 bg-amber-500 text-white px-4 py-2 rounded-lg shadow-lg text-center text-sm"
          >
            💡 כדי שההקלטה תמשיך - השאר את המסך דלוק ואת האפליקציה פתוחה
          </motion.div>
        )}
      </div>
      
      {/* Controls */}
      <div className="p-4 pb-8 safe-area-pb space-y-4">
        {!isRecording && (
          <RecordingStatus
            isRecording={isRecording}
            isPaused={isPaused}
            duration={duration}
            pointsCount={points.length}
            stopsCount={stops.length}
          />
        )}

        <RecordingControls
          isRecording={isRecording}
          isPaused={isPaused}
          onStart={handleStart}
          onPause={handlePause}
          onResume={handleResume}
          onStop={handleStop}
          onAddStop={() => setShowAddStop(true)}
          onMarkImportant={handleMarkImportant}
          disabled={!currentLocation}
        />
      </div>
      
      {/* Picture-in-Picture overlay when app is backgrounded */}
      <RecordingPiP
        isRecording={isRecording}
        isPaused={isPaused}
        duration={duration}
        pointsCount={points.length}
        stopsCount={stops.length}
      />

      {/* Add Stop Sheet */}
      <AddStopSheet
        isOpen={showAddStop}
        onClose={() => setShowAddStop(false)}
        onSave={handleAddStop}
        currentLocation={currentLocation}
      />
    </div>
  );
}