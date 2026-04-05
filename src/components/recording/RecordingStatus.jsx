import React from 'react';
import { Circle, Pause, MapPin, Clock, Navigation } from 'lucide-react';
import { motion } from 'framer-motion';

export default function RecordingStatus({ 
  isRecording, 
  isPaused, 
  duration, 
  pointsCount, 
  stopsCount 
}) {
  const formatDuration = (seconds) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hrs > 0) {
      return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-lg p-4" dir="rtl">
      {/* Recording Status Badge */}
      <div className="flex items-center justify-between mb-4">
        <motion.div 
          className={`flex items-center gap-2 px-4 py-2 rounded-full ${
            isRecording && !isPaused 
              ? 'bg-red-100 text-red-700' 
              : isPaused 
                ? 'bg-yellow-100 text-yellow-700'
                : 'bg-gray-100 text-gray-600'
          }`}
          animate={isRecording && !isPaused ? { scale: [1, 1.02, 1] } : {}}
          transition={{ duration: 1.5, repeat: Infinity }}
        >
          {isRecording && !isPaused ? (
            <>
              <motion.div
                className="w-3 h-3 bg-red-500 rounded-full"
                animate={{ opacity: [1, 0.4, 1] }}
                transition={{ duration: 1, repeat: Infinity }}
              />
              <span className="font-semibold text-sm">מקליט</span>
            </>
          ) : isPaused ? (
            <>
              <Pause className="w-4 h-4" />
              <span className="font-semibold text-sm">מושהה</span>
            </>
          ) : (
            <>
              <Circle className="w-4 h-4" />
              <span className="font-semibold text-sm">ממתין</span>
            </>
          )}
        </motion.div>
        
        <div className="flex items-center gap-2 text-slate-700">
          <Clock className="w-4 h-4" />
          <span className="font-mono text-lg font-bold">{formatDuration(duration)}</span>
        </div>
      </div>
      
      {/* Stats Row */}
      <div className="flex justify-around">
        <div className="text-center">
          <div className="flex items-center justify-center gap-1 text-blue-600 mb-1">
            <Navigation className="w-4 h-4" />
          </div>
          <p className="text-2xl font-bold text-slate-800">{pointsCount}</p>
          <p className="text-xs text-slate-500">נקודות</p>
        </div>
        
        <div className="w-px bg-slate-200" />
        
        <div className="text-center">
          <div className="flex items-center justify-center gap-1 text-emerald-600 mb-1">
            <MapPin className="w-4 h-4" />
          </div>
          <p className="text-2xl font-bold text-slate-800">{stopsCount}</p>
          <p className="text-xs text-slate-500">תחנות</p>
        </div>
      </div>
    </div>
  );
}