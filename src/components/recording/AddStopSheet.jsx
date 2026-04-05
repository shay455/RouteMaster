import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ArrowUp, ArrowDown, Square, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

const stopTypes = [
  { id: 'pickup', label: 'עליה', icon: ArrowUp, color: 'bg-emerald-500', lightColor: 'bg-emerald-100 text-emerald-700 border-emerald-300' },
  { id: 'dropoff', label: 'ירידה', icon: ArrowDown, color: 'bg-red-500', lightColor: 'bg-red-100 text-red-700 border-red-300' },
  { id: 'stop', label: 'עצירה', icon: Square, color: 'bg-amber-500', lightColor: 'bg-amber-100 text-amber-700 border-amber-300' },
];

export default function AddStopSheet({ isOpen, onClose, onSave, currentLocation }) {
  const [selectedType, setSelectedType] = useState('pickup');
  const [name, setName] = useState('');
  const [note, setNote] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    if (!currentLocation) return;
    
    setIsSaving(true);
    await onSave({
      type: selectedType,
      name: name.trim() || null,
      note: note.trim() || null,
      lat: currentLocation[0],
      lng: currentLocation[1],
    });
    setIsSaving(false);
    setName('');
    setNote('');
    setSelectedType('pickup');
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 z-40"
            onClick={onClose}
          />
          
          {/* Sheet */}
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed bottom-0 left-0 right-0 bg-white rounded-t-3xl z-50 shadow-2xl"
            dir="rtl"
          >
            {/* Handle */}
            <div className="flex justify-center pt-3 pb-2">
              <div className="w-12 h-1.5 bg-slate-300 rounded-full" />
            </div>
            
            {/* Header */}
            <div className="flex items-center justify-between px-6 pb-4">
              <h2 className="text-xl font-bold text-slate-800">הוסף תחנה</h2>
              <button
                onClick={onClose}
                className="p-2 hover:bg-slate-100 rounded-full transition-colors"
              >
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            
            <div className="px-6 pb-8 space-y-6">
              {/* Stop Type Selection */}
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-3">סוג התחנה</label>
                <div className="grid grid-cols-3 gap-3">
                  {stopTypes.map((type) => (
                    <button
                      key={type.id}
                      onClick={() => setSelectedType(type.id)}
                      className={`flex flex-col items-center p-4 rounded-2xl border-2 transition-all ${
                        selectedType === type.id
                          ? `${type.lightColor} border-current`
                          : 'bg-slate-50 border-transparent hover:bg-slate-100'
                      }`}
                    >
                      <div className={`p-2 rounded-xl ${selectedType === type.id ? type.color : 'bg-slate-200'} mb-2`}>
                        <type.icon className={`w-5 h-5 ${selectedType === type.id ? 'text-white' : 'text-slate-600'}`} />
                      </div>
                      <span className={`text-sm font-medium ${selectedType === type.id ? '' : 'text-slate-600'}`}>
                        {type.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
              
              {/* Name Input */}
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-2">שם קצר (אופציונלי)</label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="לדוגמה: בית ספר, מרכז קניות..."
                  className="text-right h-12 rounded-xl"
                />
              </div>
              
              {/* Note Input */}
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-2">הערה (אופציונלי)</label>
                <Textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="הערות נוספות..."
                  className="text-right rounded-xl resize-none"
                  rows={2}
                />
              </div>
              
              {/* Save Button */}
              <Button
                onClick={handleSave}
                disabled={isSaving || !currentLocation}
                className="w-full h-14 text-lg font-semibold rounded-2xl bg-emerald-500 hover:bg-emerald-600"
              >
                {isSaving ? (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                    className="w-6 h-6 border-2 border-white border-t-transparent rounded-full"
                  />
                ) : (
                  <>
                    <Check className="w-5 h-5 ml-2" />
                    שמור תחנה
                  </>
                )}
              </Button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}