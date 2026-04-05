import React from 'react';
import { Check, SkipForward, Navigation, Map } from 'lucide-react';

export default function DrivingControls({ 
  stop, 
  onArrived, 
  onSkip, 
  isLastStop,
  isLoading 
}) {
  if (!stop) return null;

  const openInGoogleMaps = () => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${stop.lat},${stop.lng}&travelmode=driving`;
    window.open(url, '_blank');
  };

  const openInWaze = () => {
    const url = `https://waze.com/ul?ll=${stop.lat},${stop.lng}&navigate=yes`;
    window.open(url, '_blank');
  };

  return (
    <div className="space-y-3" dir="rtl">
      <style>{`
        .touch-button {
          touch-action: manipulation;
          -webkit-tap-highlight-color: transparent;
        }
      `}</style>
      {/* Navigation Buttons */}
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={openInGoogleMaps}
          className="touch-button flex items-center justify-center gap-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white py-5 rounded-2xl font-bold text-lg shadow-lg shadow-blue-200 active:scale-95 transition-transform"
        >
          <Map className="w-6 h-6" />
          Google Maps
        </button>
        
        <button
          onClick={openInWaze}
          className="touch-button flex items-center justify-center gap-2 bg-gradient-to-r from-cyan-500 to-cyan-600 text-white py-5 rounded-2xl font-bold text-lg shadow-lg shadow-cyan-200 active:scale-95 transition-transform"
        >
          <Navigation className="w-6 h-6" />
          Waze
        </button>
      </div>
      
      <div className="grid grid-cols-2 gap-3">
        {/* Arrived Button */}
        <button
          onClick={onArrived}
          disabled={isLoading}
          className="touch-button flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white py-5 rounded-2xl font-bold text-lg shadow-lg shadow-emerald-200 disabled:opacity-50 active:scale-95 transition-transform"
        >
          <Check className="w-6 h-6" />
          {isLastStop ? 'סיום' : 'הגעתי'}
        </button>
        
        {/* Skip Button */}
        <button
          onClick={onSkip}
          disabled={isLoading || isLastStop}
          className="touch-button flex items-center justify-center gap-2 bg-gradient-to-r from-slate-400 to-slate-500 text-white py-5 rounded-2xl font-bold text-lg shadow-lg shadow-slate-200 disabled:opacity-50 active:scale-95 transition-transform"
        >
          <SkipForward className="w-6 h-6" />
          דלג
        </button>
      </div>
    </div>
  );
}