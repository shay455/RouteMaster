import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, GripVertical, MapPin, Save, Map } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import LocationSearch from '@/components/search/LocationSearch';
import RouteMap from '@/components/map/RouteMap';
import { base44 } from '@/api/base44Client';
import { createPageUrl } from '@/utils';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';

function generateShareCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

const stopTypeColors = {
  pickup: '#10B981',
  dropoff: '#EF4444',
  stop: '#F59E0B',
};

const stopTypeLabels = {
  pickup: 'עליה',
  dropoff: 'ירידה',
  stop: 'עצירה',
};

export default function PlanRoute() {
  const navigate = useNavigate();
  const [routeName, setRouteName] = useState('');
  const [stops, setStops] = useState([]);
  const [showSearch, setShowSearch] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleAddLocation = (location) => {
    const newStop = {
      id: Date.now().toString(),
      name: location.name.split(',')[0],
      lat: location.lat,
      lng: location.lng,
      type: 'stop',
      note: '',
      order_index: stops.length
    };
    setStops([...stops, newStop]);
    setShowSearch(false);
  };

  const handleRemoveStop = (id) => {
    setStops(stops.filter(stop => stop.id !== id));
  };

  const handleStopTypeChange = (id, newType) => {
    setStops(stops.map(stop => 
      stop.id === id ? { ...stop, type: newType } : stop
    ));
  };

  const handleDragEnd = (result) => {
    if (!result.destination) return;
    
    const items = Array.from(stops);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);
    
    // Update order_index
    const updatedItems = items.map((item, index) => ({
      ...item,
      order_index: index
    }));
    
    setStops(updatedItems);
  };

  const handleSave = async () => {
    if (!routeName.trim()) {
      alert('יש להזין שם למסלול');
      return;
    }

    if (stops.length === 0) {
      alert('יש להוסיף לפחות תחנה אחת');
      return;
    }

    setIsSaving(true);
    try {
      const shareCode = generateShareCode();
      
      // Create route
      const route = await base44.entities.Route.create({
        name: routeName,
        share_code: shareCode,
        status: 'completed',
        start_time: new Date().toISOString(),
        end_time: new Date().toISOString(),
        total_points: 0,
        total_stops: stops.length
      });

      // Create stops
      for (const stop of stops) {
        await base44.entities.Stop.create({
          route_id: route.id,
          type: stop.type,
          name: stop.name,
          note: stop.note,
          lat: stop.lat,
          lng: stop.lng,
          order_index: stop.order_index
        });
      }

      navigate(createPageUrl('RouteComplete') + `?id=${route.id}`);
    } catch (error) {
      console.error('Error saving route:', error);
      alert('שגיאה בשמירת המסלול: ' + error.message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-100 to-slate-200 flex flex-col" dir="rtl">
      {/* Map Preview */}
      <div className="h-64 relative">
        <RouteMap
          points={[]}
          stops={stops}
          showCurrentLocation={false}
          className="absolute inset-0"
          zoom={stops.length > 0 ? 12 : 8}
          center={stops.length > 0 ? [stops[0].lat, stops[0].lng] : null}
        />
      </div>

      {/* Content */}
      <div className="flex-1 p-6 space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          {/* Route Name */}
          <div className="bg-white rounded-2xl p-5 shadow-lg">
            <label className="block text-sm font-medium text-slate-600 mb-2">שם המסלול</label>
            <Input
              value={routeName}
              onChange={(e) => setRouteName(e.target.value)}
              placeholder="לדוגמה: מסלול הסעות בוקר"
              className="h-12 text-right rounded-xl"
            />
          </div>

          {/* Search */}
          {showSearch ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl p-5 shadow-lg"
            >
              <LocationSearch
                onSelectLocation={handleAddLocation}
                placeholder="חפש מקום להוספה..."
              />
              <Button
                variant="outline"
                onClick={() => setShowSearch(false)}
                className="w-full mt-3 rounded-xl"
              >
                ביטול
              </Button>
            </motion.div>
          ) : (
            <Button
              onClick={() => setShowSearch(true)}
              className="w-full h-14 text-lg font-semibold rounded-2xl bg-gradient-to-r from-blue-500 to-blue-600"
            >
              <Plus className="w-5 h-5 ml-2" />
              הוסף תחנה
            </Button>
          )}

          {/* Stops List */}
          {stops.length > 0 && (
            <div className="bg-white rounded-2xl p-5 shadow-lg">
              <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-blue-500" />
                תחנות המסלול ({stops.length})
              </h3>
              
              <DragDropContext onDragEnd={handleDragEnd}>
                <Droppable droppableId="stops">
                  {(provided) => (
                    <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-3">
                      {stops.map((stop, index) => (
                        <Draggable key={stop.id} draggableId={stop.id} index={index}>
                          {(provided) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              className="bg-slate-50 rounded-xl p-4 flex items-center gap-3"
                            >
                              <div {...provided.dragHandleProps}>
                                <GripVertical className="w-5 h-5 text-slate-400" />
                              </div>
                              
                              <div className="flex-1">
                                <p className="font-medium text-slate-800">{stop.name}</p>
                                <div className="flex gap-2 mt-2">
                                  {Object.entries(stopTypeLabels).map(([type, label]) => (
                                    <button
                                      key={type}
                                      onClick={() => handleStopTypeChange(stop.id, type)}
                                      className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                                        stop.type === type
                                          ? 'bg-blue-500 text-white'
                                          : 'bg-slate-200 text-slate-600'
                                      }`}
                                    >
                                      {label}
                                    </button>
                                  ))}
                                </div>
                              </div>
                              
                              <button
                                onClick={() => handleRemoveStop(stop.id)}
                                className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                              >
                                <Trash2 className="w-5 h-5 text-red-500" />
                              </button>
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </DragDropContext>
            </div>
          )}

          {/* Save Button */}
          {stops.length > 0 && (
            <Button
              onClick={handleSave}
              disabled={isSaving || !routeName.trim()}
              className="w-full h-14 text-lg font-semibold rounded-2xl bg-gradient-to-r from-emerald-500 to-emerald-600"
            >
              {isSaving ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <Save className="w-5 h-5 ml-2" />
                  שמור מסלול
                </>
              )}
            </Button>
          )}
        </motion.div>
      </div>
    </div>
  );
}