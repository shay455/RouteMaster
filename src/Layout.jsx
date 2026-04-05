import React from 'react';
import { Link } from 'react-router-dom';
import { Home, History, KeyRound, Route } from 'lucide-react';
import { createPageUrl } from '@/utils';

export default function Layout({ children, currentPageName }) {
  return (
    <div className="min-h-screen bg-slate-100">
      <style>{`
        :root {
          --safe-area-inset-bottom: env(safe-area-inset-bottom, 0px);
        }
        .safe-area-pb {
          padding-bottom: max(2rem, var(--safe-area-inset-bottom));
        }
        html, body {
          overscroll-behavior: none;
        }
        /* Hide scrollbar */
        ::-webkit-scrollbar {
          display: none;
        }
        * {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        /* Leaflet fixes */
        .leaflet-container {
          font-family: inherit;
        }
        /* Mobile touch optimization */
        button, a, [role="button"] {
          touch-action: manipulation;
          -webkit-tap-highlight-color: transparent;
          -webkit-touch-callout: none;
        }
        .active\:scale-98:active {
          transform: scale(0.98);
        }
        .active\:scale-95:active {
          transform: scale(0.95);
        }
      `}</style>
      <header className="bg-white shadow-sm border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            {currentPageName !== 'Home' && (
              <Link 
                to={createPageUrl('Home')} 
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors active:scale-95"
                style={{ touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }}
              >
                <Home className="w-6 h-6 text-slate-600" />
              </Link>
            )}
            {currentPageName === 'Home' && <div className="w-10" />}
            <h1 className="text-2xl font-bold text-slate-800 flex-1 text-center">wheelel</h1>
            <div className="w-10" />
          </div>
        </div>
      </header>

      <div className="flex-1 overflow-auto pb-20">
        {children}
      </div>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 safe-area-pb z-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-around py-2">
            <Link 
              to={createPageUrl('Home')} 
              className={`flex flex-col items-center gap-1 p-2 rounded-lg transition-colors min-w-[70px] ${
                currentPageName === 'Home' 
                  ? 'text-blue-600 bg-blue-50' 
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Home className="w-6 h-6" />
              <span className="text-xs font-medium">בית</span>
            </Link>

            <Link 
              to={createPageUrl('MyRoutes')} 
              className={`flex flex-col items-center gap-1 p-2 rounded-lg transition-colors min-w-[70px] ${
                currentPageName === 'MyRoutes' 
                  ? 'text-blue-600 bg-blue-50' 
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <History className="w-6 h-6" />
              <span className="text-xs font-medium">ההקלטות</span>
            </Link>

            <Link 
              to={createPageUrl('JoinRoute')} 
              className={`flex flex-col items-center gap-1 p-2 rounded-lg transition-colors min-w-[70px] ${
                currentPageName === 'JoinRoute' 
                  ? 'text-blue-600 bg-blue-50' 
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <KeyRound className="w-6 h-6" />
              <span className="text-xs font-medium">הצטרף</span>
            </Link>

            <Link 
              to={createPageUrl('RecordRoute')} 
              className={`flex flex-col items-center gap-1 p-2 rounded-lg transition-colors min-w-[70px] ${
                currentPageName === 'RecordRoute' 
                  ? 'text-blue-600 bg-blue-50' 
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Route className="w-6 h-6" />
              <span className="text-xs font-medium">הקלט</span>
            </Link>
          </div>
        </div>
      </nav>
      </div>);

      }