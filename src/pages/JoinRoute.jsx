import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { KeyRound, ArrowLeft, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { createPageUrl } from '@/utils';
import { Link } from 'react-router-dom';

export default function JoinRoute() {
  const navigate = useNavigate();
  const [code, setCode] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState(null);

  const handleSearch = async () => {
    if (code.length < 4) {
      setError('הקוד קצר מדי');
      return;
    }

    console.log('JoinRoute: Searching for code:', code);
    setIsSearching(true);
    setError(null);

    try {
      console.log('JoinRoute: Fetching route with code:', code.toUpperCase().trim());
      const routes = await base44.entities.Route.filter({ 
        share_code: code.toUpperCase().trim(),
        status: 'completed'
      });
      console.log('JoinRoute: Found routes:', routes);

      if (routes.length > 0) {
        console.log('JoinRoute: Navigating to route:', routes[0].id);
        navigate(createPageUrl('DrivingMode') + `?id=${routes[0].id}`);
      } else {
        console.log('JoinRoute: No route found');
        setError('לא נמצא מסלול עם קוד זה');
      }
    } catch (error) {
      console.error('JoinRoute: Error searching route:', error);
      setError('שגיאה בחיפוש המסלול: ' + error.message);
    } finally {
      setIsSearching(false);
    }
  };

  const handleCodeChange = (e) => {
    const value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
    setCode(value);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-slate-100 flex flex-col" dir="rtl">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-500 to-indigo-600 pt-12 pb-24 px-6 text-white text-center">
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 200 }}
          className="w-20 h-20 bg-white/20 rounded-3xl flex items-center justify-center mx-auto mb-6"
        >
          <KeyRound className="w-10 h-10" />
        </motion.div>
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-3xl font-bold mb-2"
        >
          הצטרף למסלול
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-blue-100"
        >
          הזן את קוד השיתוף שקיבלת
        </motion.p>
      </div>

      {/* Content */}
      <div className="flex-1 px-6 -mt-12">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white rounded-3xl shadow-xl p-8"
        >
          {/* Code Input */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-slate-600 mb-3">קוד שיתוף</label>
            <Input
              value={code}
              onChange={handleCodeChange}
              placeholder="XXXXXX"
              className="h-16 text-center text-3xl font-mono tracking-[0.4em] rounded-2xl border-2 focus:border-blue-500"
              maxLength={6}
            />
          </div>

          {/* Error Message */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-red-50 text-red-600 px-4 py-3 rounded-xl text-center mb-6"
            >
              {error}
            </motion.div>
          )}

          {/* Search Button */}
          <Button
            onClick={handleSearch}
            disabled={isSearching || code.length < 4}
            className="w-full h-14 text-lg font-semibold rounded-2xl bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700"
          >
            {isSearching ? (
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                className="w-6 h-6 border-2 border-white border-t-transparent rounded-full"
              />
            ) : (
              <>
                <Search className="w-5 h-5 ml-2" />
                מצא מסלול
              </>
            )}
          </Button>
        </motion.div>

        {/* Back Link */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mt-8 text-center"
        >
          <Link 
            to={createPageUrl('Home')}
            className="inline-flex items-center text-slate-600 hover:text-slate-800 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 ml-2" />
            חזור לדף הבית
          </Link>
        </motion.div>
      </div>
    </div>
  );
}