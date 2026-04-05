import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUp, ArrowDown, Square, Navigation, MapPin } from 'lucide-react';

const stopTypeConfig = {
  pickup: { 
    icon: ArrowUp, 
    label: 'עליה', 
    color: 'text-emerald-600',
    bgColor: 'bg-emerald-100',
    borderColor: 'border-emerald-300'
  },
  dropoff: { 
    icon: ArrowDown, 
    label: 'ירידה', 
    color: 'text-red-600',
    bgColor: 'bg-red-100',
    borderColor: 'border-red-300'
  },
  stop: { 
    icon: Square, 
    label: 'עצירה', 
    color: 'text-amber-600',
    bgColor: 'bg-amber-100',
    borderColor: 'border-amber-300'
  },
};

function haversineDistance(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const toRad = (x) => x * Math.PI / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
            Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

export default function NextStopCard({ stop, currentLocation, currentIndex, totalStops }) {
  if (!stop) return null;

  const config = stopTypeConfig[stop.type] || stopTypeConfig.stop;
  const Icon = config.icon;
  
  let distance = null;
  if (currentLocation) {
    const km = haversineDistance(
      currentLocation[0], currentLocation[1],
      stop.lat, stop.lng
    );
    distance = km < 1 ? `${Math.round(km * 1000)} מ'` : `${km.toFixed(1)} ק"מ`;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`bg-white rounded-3xl shadow-xl border-2 ${config.borderColor} overflow-hidden`}
      dir="rtl"
    >
      {/* Header */}
      <div className={`${config.bgColor} px-6 py-4`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`p-3 rounded-2xl bg-white shadow-sm`}>
              <Icon className={`w-7 h-7 ${config.color}`} />
            </div>
            <div>
              <p className="text-sm text-slate-600 font-medium">תחנה הבאה</p>
              <p className={`text-lg font-bold ${config.color}`}>{config.label}</p>
            </div>
          </div>
          <div className="text-left">
            <p className="text-sm text-slate-500">תחנה</p>
            <p className="text-2xl font-bold text-slate-800">{currentIndex + 1}/{totalStops}</p>
          </div>
        </div>
      </div>
      
      {/* Content */}
      <div className="p-6 space-y-4">
        {/* Stop Name */}
        {stop.name && (
          <div className="flex items-start gap-3">
            <MapPin className="w-5 h-5 text-slate-400 mt-1" />
            <div>
              <p className="text-sm text-slate-500">שם התחנה</p>
              <p className="text-xl font-bold text-slate-800">{stop.name}</p>
            </div>
          </div>
        )}
        
        {/* Note */}
        {stop.note && (
          <div className="bg-slate-50 rounded-2xl p-4">
            <p className="text-sm text-slate-600">{stop.note}</p>
          </div>
        )}
        
        {/* Distance */}
        {distance && (
          <div className="flex items-center gap-3 text-slate-600">
            <Navigation className="w-5 h-5" />
            <span>מרחק משוער: <strong className="text-slate-800">{distance}</strong></span>
          </div>
        )}
      </div>
    </motion.div>
  );
}