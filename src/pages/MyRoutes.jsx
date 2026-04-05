import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { Route, MapPin, Clock, Calendar, ChevronLeft, Share2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import OpenInMapsButton from '@/components/route/OpenInMapsButton';
import { createPageUrl } from '@/utils';
import moment from 'moment';

export default function MyRoutes() {
  const [routes, setRoutes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [routeStops, setRouteStops] = useState({});

  useEffect(() => {
    console.log('MyRoutes: Component mounted');
    loadRoutes();
  }, []);

  const loadRoutes = async () => {
    try {
      console.log('MyRoutes: Loading all routes...');
      const routesData = await base44.entities.Route.list('-created_date');
      console.log('MyRoutes: Routes loaded:', routesData.length, routesData);
      setRoutes(routesData);
      
      // Load stops for each route
      const stopsData = {};
      for (const route of routesData) {
        const stops = await base44.entities.Stop.filter(
          { route_id: route.id },
          'order_index'
        );
        stopsData[route.id] = stops;
      }
      setRouteStops(stopsData);
    } catch (error) {
      console.error('MyRoutes: Error loading routes:', error);
      setRoutes([]);
    } finally {
      setIsLoading(false);
    }
  };

  const formatDuration = (startTime, endTime) => {
    if (!startTime || !endTime) return '--';
    const duration = moment(endTime).diff(moment(startTime), 'minutes');
    if (duration < 60) return `${duration} דקות`;
    const hours = Math.floor(duration / 60);
    const minutes = duration % 60;
    return `${hours}:${minutes.toString().padStart(2, '0')} שעות`;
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

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-100 to-slate-200 pb-8" dir="rtl">
      <div className="max-w-2xl mx-auto px-4 py-6">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <h1 className="text-3xl font-bold text-slate-800 mb-2">ההקלטות שלי</h1>
          <p className="text-slate-600">כל המסלולים שהקלטת</p>
        </motion.div>

        {routes.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-3xl p-8 shadow-lg text-center"
          >
            <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Route className="w-10 h-10 text-slate-400" />
            </div>
            <h2 className="text-xl font-bold text-slate-800 mb-2">אין הקלטות עדיין</h2>
            <p className="text-slate-600 mb-6">התחל להקליט מסלולים כדי לראות אותם כאן</p>
            <Link to={createPageUrl('Home')}>
              <Button className="bg-blue-500 hover:bg-blue-600">
                חזור לדף הבית
              </Button>
            </Link>
          </motion.div>
        ) : (
          <div className="space-y-4">
            {routes.map((route, index) => (
              <motion.div
                key={route.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Link to={createPageUrl('RouteComplete') + `?id=${route.id}`}>
                  <div className="bg-white rounded-2xl p-5 shadow-md hover:shadow-xl transition-all active:scale-98">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                          <Route className="w-6 h-6 text-blue-600" />
                        </div>
                        <div>
                          <h3 className="font-bold text-slate-800 text-lg">{route.name}</h3>
                          <div className="flex items-center gap-2 text-sm text-slate-500">
                            <Calendar className="w-3.5 h-3.5" />
                            <span>{moment(route.created_date).format('DD/MM/YYYY')}</span>
                          </div>
                        </div>
                      </div>
                      <div className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        route.status === 'completed' 
                          ? 'bg-emerald-100 text-emerald-700' 
                          : 'bg-amber-100 text-amber-700'
                      }`}>
                        {route.status === 'completed' ? 'הושלם' : 'בהקלטה'}
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-4 mb-3">
                      <div className="bg-slate-50 rounded-lg p-3">
                        <div className="flex items-center gap-1.5 text-slate-500 text-xs mb-1">
                          <MapPin className="w-3.5 h-3.5" />
                          <span>תחנות</span>
                        </div>
                        <div className="text-xl font-bold text-slate-800">{route.total_stops || 0}</div>
                      </div>
                      
                      <div className="bg-slate-50 rounded-lg p-3">
                        <div className="flex items-center gap-1.5 text-slate-500 text-xs mb-1">
                          <Route className="w-3.5 h-3.5" />
                          <span>נקודות</span>
                        </div>
                        <div className="text-xl font-bold text-slate-800">{route.total_points || 0}</div>
                      </div>

                      <div className="bg-slate-50 rounded-lg p-3">
                        <div className="flex items-center gap-1.5 text-slate-500 text-xs mb-1">
                          <Clock className="w-3.5 h-3.5" />
                          <span>משך</span>
                        </div>
                        <div className="text-sm font-bold text-slate-800">
                          {formatDuration(route.start_time, route.end_time)}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                     {route.share_code && (
                       <div className="flex items-center justify-between bg-slate-50 rounded-lg p-3">
                         <div className="flex items-center gap-2">
                           <Share2 className="w-4 h-4 text-slate-500" />
                           <span className="text-sm text-slate-600">קוד שיתוף:</span>
                           <span className="font-mono font-bold text-blue-600">{route.share_code}</span>
                         </div>
                         <ChevronLeft className="w-5 h-5 text-slate-400" />
                       </div>
                     )}

                     {routeStops[route.id] && routeStops[route.id].length > 0 && (
                       <div onClick={(e) => e.preventDefault()}>
                         <OpenInMapsButton stops={routeStops[route.id]} />
                       </div>
                     )}
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}