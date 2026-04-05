import React from 'react';
import { Play, Pause, Square, MapPin, Flag } from 'lucide-react';

export default function RecordingControls({
  isRecording,
  isPaused,
  onStart,
  onPause,
  onResume,
  onStop,
  onAddStop,
  onMarkImportant,
  disabled = false
}) {
  return (
    <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-lg p-4" dir="rtl">
      <style>{`
        .touch-button {
          touch-action: manipulation;
          -webkit-tap-highlight-color: transparent;
        }
      `}</style>
      <div className="grid grid-cols-2 gap-3">
        {/* Start/Pause Button */}
        {!isRecording ? (
          <button
            onClick={() => {
              console.log('🟢 Start button clicked!');
              onStart();
            }}
            disabled={disabled}
            className="col-span-2 flex items-center justify-center gap-3 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white py-5 rounded-2xl font-bold text-lg shadow-lg shadow-emerald-200 disabled:opacity-50 active:scale-95 transition-transform"
            style={{ touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }}
          >
            <Play className="w-7 h-7 fill-current" />
            {disabled ? 'מחפש מיקום...' : 'התחל הקלטה'}
          </button>
        ) : (
          <>
            {/* Pause/Resume */}
            <button
              onClick={() => {
                console.log('🟡 Pause/Resume clicked!');
                isPaused ? onResume() : onPause();
              }}
              className={`flex items-center justify-center gap-2 py-5 rounded-2xl font-bold text-lg shadow-lg active:scale-95 transition-transform ${
                isPaused
                  ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 text-white shadow-emerald-200'
                  : 'bg-gradient-to-r from-amber-400 to-amber-500 text-white shadow-amber-200'
              }`}
              style={{ touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }}
            >
              {isPaused ? (
                <>
                  <Play className="w-6 h-6 fill-current" />
                  המשך
                </>
              ) : (
                <>
                  <Pause className="w-6 h-6" />
                  השהה
                </>
              )}
            </button>
            
            {/* Stop */}
            <button
              onClick={() => {
                console.log('🔴 Stop clicked!');
                onStop();
              }}
              className="flex items-center justify-center gap-2 bg-gradient-to-r from-red-500 to-red-600 text-white py-5 rounded-2xl font-bold text-lg shadow-lg shadow-red-200 active:scale-95 transition-transform"
              style={{ touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }}
            >
              <Square className="w-6 h-6 fill-current" />
              סיים
            </button>
          </>
        )}
        
        {/* Add Stop Button */}
        <button
          onClick={() => {
            console.log('🔵 Add Stop clicked!');
            onAddStop();
          }}
          disabled={!isRecording || disabled}
          className="flex items-center justify-center gap-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white py-5 rounded-2xl font-bold text-lg shadow-lg shadow-blue-200 disabled:opacity-50 active:scale-95 transition-transform"
          style={{ touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }}
        >
          <MapPin className="w-6 h-6" />
          הוסף תחנה
        </button>
        
        {/* Mark Important */}
        <button
          onClick={() => {
            console.log('🟣 Mark Important clicked!');
            onMarkImportant();
          }}
          disabled={!isRecording || isPaused || disabled}
          className="flex items-center justify-center gap-2 bg-gradient-to-r from-purple-500 to-purple-600 text-white py-5 rounded-2xl font-bold text-lg shadow-lg shadow-purple-200 disabled:opacity-50 active:scale-95 transition-transform"
          style={{ touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }}
        >
          <Flag className="w-6 h-6" />
          סמן נקודה
        </button>
      </div>
    </div>
  );
}