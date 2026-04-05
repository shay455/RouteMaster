import React, { useState } from 'react';
import { Map, Navigation } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';
import { openRouteInExternalMap } from './mapHelpers';

export default function OpenInMapsButton({ stops, className = '' }) {
  const [showOptions, setShowOptions] = useState(false);

  if (!stops || stops.length === 0) return null;

  const handleOpenInMap = (app) => {
    openRouteInExternalMap(stops, app);
    setShowOptions(false);
  };

  return (
    <div className="relative" dir="rtl">
      <Button
        onClick={() => setShowOptions(!showOptions)}
        variant="outline"
        className={`w-full h-14 text-lg font-semibold rounded-2xl ${className}`}
      >
        <Map className="w-5 h-5 ml-2" />
        פתח במפה חיצונית
      </Button>

      <AnimatePresence>
        {showOptions && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowOptions(false)}
              className="fixed inset-0 bg-black/50 z-40"
            />
            
            {/* Options */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="absolute bottom-full left-0 right-0 mb-2 bg-white rounded-2xl shadow-xl overflow-hidden z-50"
            >
              <button
                onClick={() => handleOpenInMap('google')}
                className="w-full px-5 py-4 text-right hover:bg-slate-50 transition-colors flex items-center gap-3 border-b border-slate-100"
              >
                <Map className="w-5 h-5 text-blue-500" />
                <div>
                  <p className="font-semibold text-slate-800">Google Maps</p>
                  <p className="text-xs text-slate-500">פתח עם כל התחנות</p>
                </div>
              </button>
              
              <button
                onClick={() => handleOpenInMap('waze')}
                className="w-full px-5 py-4 text-right hover:bg-slate-50 transition-colors flex items-center gap-3"
              >
                <Navigation className="w-5 h-5 text-cyan-500" />
                <div>
                  <p className="font-semibold text-slate-800">Waze</p>
                  <p className="text-xs text-slate-500">ניווט לתחנה הראשונה</p>
                </div>
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}