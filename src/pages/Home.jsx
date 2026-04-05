import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Route, KeyRound, ChevronLeft, Mountain, History, Map } from 'lucide-react';
import { createPageUrl } from '@/utils';

export default function Home() {

  return (
    <div className="min-h-screen relative flex items-center justify-center px-6" dir="rtl">
      {/* Background Image */}
      <div 
        className="absolute inset-0 bg-cover bg-center"
        style={{ 
          backgroundImage: 'url(https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/697a7377af513aead70b6f4d/973dc3ad8_GImage.png)',
        }}
      />
      <div className="absolute inset-0 bg-black/50" />
      
      <div className="relative z-10 w-full max-w-md">
        {/* Title */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-3xl font-bold text-white mb-4">
            נווט
            <span className="bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent"> חכם</span>
          </h1>
          <p className="text-slate-400 text-lg">
            הקלט מסלולים, שתף עם נהגים חדשים, ונווט בקלות
          </p>
        </motion.div>

        {/* Main Actions */}
        <div className="space-y-4">
          <style>{`
            .touch-card {
              touch-action: manipulation;
              -webkit-tap-highlight-color: transparent;
            }
          `}</style>
          
          {/* הקלט מסלול */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Link to={createPageUrl('RecordRoute')} className="block touch-card">
              <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-3xl p-6 shadow-xl shadow-blue-500/30 hover:shadow-blue-500/50 transition-all active:scale-98">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center">
                    <Route className="w-7 h-7 text-white" />
                  </div>
                  <div className="flex-1">
                    <h2 className="text-xl font-bold text-white mb-1">הקלט מסלול</h2>
                    <p className="text-blue-100 text-sm">מסלול הסעות עם תחנות</p>
                  </div>
                  <ChevronLeft className="w-6 h-6 text-white/60" />
                </div>
              </div>
            </Link>
          </motion.div>

          {/* תכנן מסלול */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Link to={createPageUrl('PlanRoute')} className="block touch-card">
              <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-3xl p-6 shadow-xl shadow-purple-500/30 hover:shadow-purple-500/50 transition-all active:scale-98">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center">
                    <Map className="w-7 h-7 text-white" />
                  </div>
                  <div className="flex-1">
                    <h2 className="text-xl font-bold text-white mb-1">תכנן מסלול</h2>
                    <p className="text-purple-100 text-sm">חפש מקומות ותכנן מראש</p>
                  </div>
                  <ChevronLeft className="w-6 h-6 text-white/60" />
                </div>
              </div>
            </Link>
          </motion.div>

          {/* הקלט טיול */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
          >
            <Link to={createPageUrl('RecordHike')} className="block touch-card">
              <div className="bg-gradient-to-r from-orange-500 to-orange-600 rounded-3xl p-6 shadow-xl shadow-orange-500/30 hover:shadow-orange-500/50 transition-all active:scale-98">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center">
                    <Mountain className="w-7 h-7 text-white" />
                  </div>
                  <div className="flex-1">
                    <h2 className="text-xl font-bold text-white mb-1">הקלט טיול</h2>
                    <p className="text-orange-100 text-sm">טיול עם נקודות עצירה</p>
                  </div>
                  <ChevronLeft className="w-6 h-6 text-white/60" />
                </div>
              </div>
            </Link>
          </motion.div>

          {/* הצטרף למסלול */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
          >
            <Link to={createPageUrl('JoinRoute')} className="block touch-card">
              <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-3xl p-6 shadow-xl shadow-emerald-500/30 hover:shadow-emerald-500/50 transition-all active:scale-98">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center">
                    <KeyRound className="w-7 h-7 text-white" />
                  </div>
                  <div className="flex-1">
                    <h2 className="text-xl font-bold text-white mb-1">הצטרף למסלול</h2>
                    <p className="text-emerald-100 text-sm">יש לך קוד? התחל לנווט</p>
                  </div>
                  <ChevronLeft className="w-6 h-6 text-white/60" />
                </div>
              </div>
            </Link>
          </motion.div>

          {/* ההקלטות שלי */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45 }}
          >
            <Link to={createPageUrl('MyRoutes')} className="block touch-card">
              <div className="bg-gradient-to-r from-slate-600 to-slate-700 rounded-3xl p-6 shadow-xl shadow-slate-500/30 hover:shadow-slate-500/50 transition-all active:scale-98">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center">
                    <History className="w-7 h-7 text-white" />
                  </div>
                  <div className="flex-1">
                    <h2 className="text-xl font-bold text-white mb-1">ההקלטות שלי</h2>
                    <p className="text-slate-100 text-sm">צפייה בהקלטות קודמות</p>
                  </div>
                  <ChevronLeft className="w-6 h-6 text-white/60" />
                </div>
              </div>
            </Link>
          </motion.div>
        </div>
      </div>
    </div>
  );
}