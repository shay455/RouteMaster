import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { CheckCircle, Route, MapPin, Clock, ArrowLeft, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import ShareCodeDisplay from '@/components/common/ShareCodeDisplay';
import RouteMap from '@/components/map/RouteMap';
import OpenInMapsButton from '@/components/route/OpenInMapsButton';
import { createPageUrl } from '@/utils';

export default function RouteComplete() {
  const [route, setRoute] = useState(null);
  const [points, setPoints] = useState([]);
  const [stops, setStops] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [routeName, setRouteName] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const loadRoute = async () => {
      const urlParams = new URLSearchParams(window.location.search);
      const routeId = urlParams.get('id');
      
      if (routeId) {
        const routeData = await base44.entities.Route.filter({ id: routeId });
        if (routeData.length > 0) {
          setRoute(routeData[0]);
          setRouteName(routeData[0].name);
          
          const pointsData = await base44.entities.RoutePoint.filter({ route_id: routeId }, 'timestamp');
          setPoints(pointsData);
          
          const stopsData = await base44.entities.Stop.filter({ route_id: routeId }, 'order_index');
          setStops(stopsData);
        }
      }
      setIsLoading(false);
    };
    
    loadRoute();
  }, []);

  const handleSaveName = async () => {
    if (!route || !routeName.trim()) return;
    setIsSaving(true);
    await base44.entities.Route.update(route.id, { name: routeName.trim() });
    setRoute({ ...route, name: routeName.trim() });
    setIsSaving(false);
  };

  const formatDuration = () => {
    if (!route?.start_time || !route?.end_time) return '--';
    const start = new Date(route.start_time);
    const end = new Date(route.end_time);
    const diff = Math.floor((end - start) / 1000);
    const mins = Math.floor(diff / 60);
    const secs = diff % 60;
    return `${mins} דקות ${secs} שניות`;
  };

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
        <div className="text-center">
          <p className="text-slate-600 text-lg mb-4">המסלול לא נמצא</p>
          <Link to={createPageUrl('Home')}>
            <Button>חזור לדף הבית</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 to-slate-100" dir="rtl">
      {/* Success Header */}
      <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 pt-12 pb-20 px-6 text-white text-center">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 200 }}
          className="mb-4"
        >
          <CheckCircle className="w-20 h-20 mx-auto" strokeWidth={1.5} />
        </motion.div>
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-3xl font-bold mb-2"
        >
          המסלול נשמר!
        </motion.h1>
        <p className="text-emerald-100">שתף את הקוד עם הנהג החדש</p>
      </div>

      <div className="px-6 -mt-12 space-y-6 pb-8">
        {/* Share Code */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <ShareCodeDisplay code={route.share_code} routeName={route.name} />
        </motion.div>

        {/* Route Name Edit */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white rounded-2xl p-5 shadow-lg"
        >
          <label className="block text-sm font-medium text-slate-600 mb-2">שם המסלול</label>
          <div className="flex gap-2">
            <Input
              value={routeName}
              onChange={(e) => setRouteName(e.target.value)}
              className="flex-1 h-12 rounded-xl text-right"
            />
            <Button 
              onClick={handleSaveName} 
              disabled={isSaving}
              className="h-12 px-6 rounded-xl"
            >
              שמור
            </Button>
          </div>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="grid grid-cols-3 gap-3"
        >
          <div className="bg-white rounded-2xl p-4 text-center shadow-lg">
            <Route className="w-6 h-6 text-blue-500 mx-auto mb-2" />
            <p className="text-2xl font-bold text-slate-800">{points.length}</p>
            <p className="text-xs text-slate-500">נקודות</p>
          </div>
          <div className="bg-white rounded-2xl p-4 text-center shadow-lg">
            <MapPin className="w-6 h-6 text-emerald-500 mx-auto mb-2" />
            <p className="text-2xl font-bold text-slate-800">{stops.length}</p>
            <p className="text-xs text-slate-500">תחנות</p>
          </div>
          <div className="bg-white rounded-2xl p-4 text-center shadow-lg">
            <Clock className="w-6 h-6 text-purple-500 mx-auto mb-2" />
            <p className="text-sm font-bold text-slate-800">{formatDuration()}</p>
            <p className="text-xs text-slate-500">משך</p>
          </div>
        </motion.div>

        {/* Map Preview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-white rounded-2xl shadow-lg overflow-hidden"
        >
          <RouteMap
            points={points}
            stops={stops}
            showCurrentLocation={false}
            className="h-48"
          />
        </motion.div>

        {/* Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="space-y-3"
        >
          <OpenInMapsButton stops={stops} />

          <Link to={createPageUrl('RecordRoute')} className="block">
            <Button className="w-full h-14 text-lg font-semibold rounded-2xl bg-gradient-to-r from-blue-500 to-blue-600">
              <Plus className="w-5 h-5 ml-2" />
              הקלט מסלול חדש
            </Button>
          </Link>
          <Link to={createPageUrl('Home')} className="block">
            <Button variant="outline" className="w-full h-14 text-lg font-semibold rounded-2xl">
              <ArrowLeft className="w-5 h-5 ml-2" />
              חזור לדף הבית
            </Button>
          </Link>
        </motion.div>
      </div>
    </div>
  );
}