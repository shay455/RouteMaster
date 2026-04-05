import React, { useState } from 'react';
import { Search, MapPin, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { motion, AnimatePresence } from 'framer-motion';

export default function LocationSearch({ onSelectLocation, placeholder = "חפש מקום..." }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);

  const searchLocation = async (searchQuery) => {
    if (!searchQuery || searchQuery.length < 3) {
      setResults([]);
      setShowResults(false);
      return;
    }

    setIsSearching(true);
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?` +
        `q=${encodeURIComponent(searchQuery)}` +
        `&format=json` +
        `&addressdetails=1` +
        `&limit=5` +
        `&accept-language=he`,
        {
          headers: {
            'User-Agent': 'Wheelel-App'
          }
        }
      );

      const data = await response.json();
      setResults(data);
      setShowResults(true);
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSearch = (value) => {
    setQuery(value);
    const timeoutId = setTimeout(() => searchLocation(value), 500);
    return () => clearTimeout(timeoutId);
  };

  const handleSelectLocation = (result) => {
    onSelectLocation({
      name: result.display_name,
      lat: parseFloat(result.lat),
      lng: parseFloat(result.lon),
      address: result.display_name
    });
    setQuery('');
    setResults([]);
    setShowResults(false);
  };

  return (
    <div className="relative" dir="rtl">
      <div className="relative">
        <Input
          value={query}
          onChange={(e) => handleSearch(e.target.value)}
          placeholder={placeholder}
          className="pr-10 h-12 text-right rounded-xl"
        />
        <div className="absolute left-3 top-1/2 -translate-y-1/2">
          {isSearching ? (
            <Loader2 className="w-5 h-5 text-slate-400 animate-spin" />
          ) : (
            <Search className="w-5 h-5 text-slate-400" />
          )}
        </div>
      </div>

      <AnimatePresence>
        {showResults && results.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-lg overflow-hidden z-50 max-h-80 overflow-y-auto"
          >
            {results.map((result, index) => (
              <button
                key={result.place_id}
                onClick={() => handleSelectLocation(result)}
                className="w-full px-4 py-3 text-right hover:bg-slate-50 transition-colors flex items-start gap-3 border-b border-slate-100 last:border-b-0"
              >
                <MapPin className="w-5 h-5 text-blue-500 mt-0.5 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-800 truncate">
                    {result.display_name.split(',')[0]}
                  </p>
                  <p className="text-xs text-slate-500 truncate">
                    {result.display_name}
                  </p>
                </div>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}