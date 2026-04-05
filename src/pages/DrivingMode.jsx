import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import RouteMap from '@/components/map/RouteMap';
import NextStopCard from '@/components/driving/NextStopCard';
import DrivingControls from '@/components/driving/DrivingControls';
import { createPageUrl } from '@/utils';

export default function DrivingMode() {
  const navigate = useNavigate();
  const [route, setRoute] = useState(null);
  const [points, setPoints] = useState([]);
  const [stops, setStops] = useState([]);
  const [currentStopIndex, setCurrentStopIndex] = useState(0);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [heading, setHeading] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isComplete, setIsComplete] = useState(false);
  
  const watchIdRef = useRef(null);
  const wakeLockRef = useRef(null);
  const lastAnnouncedDistanceRef = useRef(null);
  const hasAnnouncedApproachingRef = useRef(false);

  // Text-to-Speech function
  const speak = (text) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel(); // Cancel any ongoing speech
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'he-IL';
      utterance.rate = 0.9;
      utterance.pitch = 1;
      window.speechSynthesis.speak(utterance);
    }
  };

  // Calculate distance between two points
  const calculateDistance = (lat1, lng1, lat2, lng2) => {
    const R = 6371000; // Earth's radius in meters
    const toRad = (x) => x * Math.PI / 180;
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
              Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.asin(Math.sqrt(a));
    return R * c;
  };

  // Wake Lock management
  const requestWakeLock = async () => {
    try {
      if ('wakeLock' in navigator) {
        wakeLockRef.current = await navigator.wakeLock.request('screen');
        console.log('✅ Wake Lock activated in DrivingMode');
        
        wakeLockRef.current.addEventListener('release', () => {
          console.log('⚠️ Wake Lock released');
        });
      } else {
        console.log('⚠️ Wake Lock not supported');
      }
    } catch (err) {
      console.error('❌ Wake Lock error:', err);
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

  const handleVisibilityChange = async () => {
    if (document.visibilityState === 'visible' && !isComplete && wakeLockRef.current === null) {
      console.log('🔄 Page visible again, re-acquiring Wake Lock');
      await requestWakeLock();
    }
  };

  useEffect(() => {
    const loadRoute = async () => {
      try {
        const urlParams = new URLSearchParams(window.location.search);
        const routeId = urlParams.get('id');
        
        console.log('DrivingMode: Loading route with ID:', routeId);
        
        if (routeId) {
          const routeData = await base44.entities.Route.filter({ id: routeId });
          console.log('DrivingMode: Route data:', routeData);
          
          if (routeData.length > 0) {
            setRoute(routeData[0]);
            
            const pointsData = await base44.entities.RoutePoint.filter({ route_id: routeId }, 'timestamp');
            console.log('DrivingMode: Points loaded:', pointsData.length);
            setPoints(pointsData);
            
            const stopsData = await base44.entities.Stop.filter({ route_id: routeId }, 'order_index');
            console.log('DrivingMode: Stops loaded:', stopsData.length);
            setStops(stopsData);
            
            // Request Wake Lock after route loads
            await requestWakeLock();
          } else {
            console.error('DrivingMode: No route found with ID:', routeId);
          }
        } else {
          console.error('DrivingMode: No route ID in URL');
        }
      } catch (error) {
        console.error('DrivingMode: Error loading route:', error);
        alert('שגיאה בטעינת המסלול: ' + error.message);
      } finally {
        setIsLoading(false);
      }
    };
    
    loadRoute();
    
    return () => {
      releaseWakeLock();
    };
  }, []);

  // Watch current location
  useEffect(() => {
    if (!navigator.geolocation) return;

    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        setCurrentLocation([pos.coords.latitude, pos.coords.longitude]);
        if (pos.coords.heading !== null && pos.coords.heading !== undefined) {
          setHeading(pos.coords.heading);
        }
      },
      () => {},
      { enableHighAccuracy: true, maximumAge: 0, timeout: 15000 }
    );

    return () => {
      if (watchIdRef.current) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  // Handle visibility change to re-acquire Wake Lock
  useEffect(() => {
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [isComplete]);

  // Voice guidance based on distance to next stop
  useEffect(() => {
    if (!currentLocation || !currentStop) return;

    const distance = calculateDistance(
      currentLocation[0],
      currentLocation[1],
      currentStop.lat,
      currentStop.lng
    );

    // Announce when approaching (< 200m) - only once
    if (distance < 200 && !hasAnnouncedApproachingRef.current) {
      const stopName = currentStop.name || 'תחנה';
      const distanceInMeters = Math.round(distance);
      speak(`מתקרבים לתחנה: ${stopName}, מרחק: ${distanceInMeters} מטר`);
      hasAnnouncedApproachingRef.current = true;
    }
  }, [currentLocation, currentStop]);

  const handleArrived = async () => {
    const stopName = currentStop?.name || 'תחנה';
    speak(`הגעתם לתחנה: ${stopName}`);
    
    if (currentStopIndex >= stops.length - 1) {
      setIsComplete(true);
      await releaseWakeLock();
    } else {
      setCurrentStopIndex(prev => prev + 1);
      hasAnnouncedApproachingRef.current = false; // Reset for next stop
      
      // Announce next stop
      if (stops[currentStopIndex + 1]) {
        const nextStopName = stops[currentStopIndex + 1]?.name || 'תחנה';
        setTimeout(() => speak(`ממשיכים לתחנה הבאה: ${nextStopName}`), 2000);
      }
    }
  };

  const handleSkip = () => {
    speak('דילגתם על תחנה');
    
    if (currentStopIndex < stops.length - 1) {
      setCurrentStopIndex(prev => prev + 1);
      hasAnnouncedApproachingRef.current = false; // Reset for next stop
      
      // Announce next stop
      if (stops[currentStopIndex + 1]) {
        const nextStopName = stops[currentStopIndex + 1]?.name || 'תחנה';
        setTimeout(() => speak(`ממשיכים לתחנה הבאה: ${nextStopName}`), 2000);
      }
    }
  };

  const currentStop = stops[currentStopIndex];
  const isLastStop = currentStopIndex >= stops.length - 1;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-100 to-slate-200 flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  if (!route) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-100 to-slate-200 flex items-center justify-center p-6" dir="rtl">
        <div className="text-center bg-white rounded-3xl p-8 shadow-xl max-w-md mx-auto">
          <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-4xl">❌</span>
          </div>
          <h2 className="text-2xl font-bold text-slate-800 mb-2">המסלול לא נמצא</h2>
          <p className="text-slate-600 mb-6">הקוד שהזנת לא קיים במערכת</p>
          <div className="space-y-3">
            <Link to={createPageUrl('JoinRoute')} className="block">
              <Button className="w-full">נסה קוד אחר</Button>
            </Link>
            <Link to={createPageUrl('Home')}>
              <Button variant="outline" className="w-full">חזור לדף הבית</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (stops.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-100 to-slate-200 flex items-center justify-center p-6" dir="rtl">
        <div className="text-center bg-white rounded-3xl p-8 shadow-xl max-w-md mx-auto">
          <div className="w-20 h-20 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-4xl">⚠️</span>
          </div>
          <h2 className="text-2xl font-bold text-slate-800 mb-2">אין תחנות במסלול</h2>
          <p className="text-slate-600 mb-6">המסלול הזה עדיין לא מכיל תחנות</p>
          <Link to={createPageUrl('Home')}>
            <Button className="w-full">חזור לדף הבית</Button>
          </Link>
        </div>
      </div>
    );
  }

  // Completion screen
  if (isComplete) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-emerald-50 to-slate-100 flex flex-col items-center justify-center p-6" dir="rtl">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 200 }}
          className="text-center"
        >
          <div className="w-24 h-24 bg-gradient-to-r from-emerald-400 to-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-emerald-200">
            <Trophy className="w-12 h-12 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-slate-800 mb-2">כל הכבוד!</h1>
          <p className="text-slate-600 mb-8">סיימת את כל התחנות במסלול</p>
          
          <div className="space-y-3">
            <Link to={createPageUrl('JoinRoute')} className="block">
              <Button className="w-full h-14 text-lg font-semibold rounded-2xl bg-gradient-to-r from-blue-500 to-blue-600">
                התחבר למסלול נוסף
              </Button>
            </Link>
            <Link to={createPageUrl('Home')} className="block">
              <Button variant="outline" className="w-full h-14 text-lg font-semibold rounded-2xl">
                חזור לדף הבית
              </Button>
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-100 to-slate-200 flex flex-col" dir="rtl">
      {/* Header */}
      <div className="bg-white shadow-sm px-4 py-3 flex items-center justify-between">
        <Link to={createPageUrl('Home')} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
          <ArrowLeft className="w-5 h-5 text-slate-600" />
        </Link>
        <h1 className="font-bold text-slate-800">{route.name}</h1>
        <div className="w-9" />
      </div>

      {/* Map */}
      <div className="flex-1 relative">
        <RouteMap
          points={points}
          stops={stops}
          currentLocation={currentLocation}
          heading={heading}
          showCurrentLocation={true}
          rotateMap={true}
          center={currentStop ? [currentStop.lat, currentStop.lng] : null}
          className="absolute inset-0"
        />

        {/* Keep Screen On Notice */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute bottom-4 left-4 right-4 bg-amber-500 text-white px-4 py-2 rounded-lg shadow-lg text-center text-sm"
        >
          💡 השאר את המסך דלוק ואת האפליקציה פתוחה
        </motion.div>
      </div>

      {/* Bottom Panel */}
      <div className="p-4 pb-8 space-y-4 safe-area-pb">
        <AnimatePresence mode="wait">
          <NextStopCard
            key={currentStopIndex}
            stop={currentStop}
            currentLocation={currentLocation}
            currentIndex={currentStopIndex}
            totalStops={stops.length}
          />
        </AnimatePresence>
        
        <DrivingControls
          stop={currentStop}
          onArrived={handleArrived}
          onSkip={handleSkip}
          isLastStop={isLastStop}
        />
      </div>
    </div>
  );
}