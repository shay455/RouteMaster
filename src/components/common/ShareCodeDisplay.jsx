import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Copy, Check, Share2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function ShareCodeDisplay({ code, routeName }) {
  const [copied, setCopied] = useState(false);

  const copyToClipboard = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const shareRoute = async () => {
    if (navigator.share) {
      await navigator.share({
        title: `מסלול: ${routeName}`,
        text: `הצטרף למסלול "${routeName}" עם הקוד: ${code}`,
      });
    } else {
      copyToClipboard();
    }
  };

  return (
    <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-3xl p-6 text-white" dir="rtl">
      <div className="text-center mb-4">
        <p className="text-slate-400 text-sm mb-1">קוד שיתוף</p>
        <motion.div
          className="text-4xl font-mono font-bold tracking-[0.3em] bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent"
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 300 }}
        >
          {code}
        </motion.div>
      </div>
      
      <div className="grid grid-cols-2 gap-3">
        <Button
          onClick={copyToClipboard}
          variant="secondary"
          className="bg-white/10 hover:bg-white/20 text-white border-0 h-12 rounded-xl"
        >
          <AnimatePresence mode="wait">
            {copied ? (
              <motion.div
                key="check"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
                className="flex items-center gap-2"
              >
                <Check className="w-5 h-5 text-emerald-400" />
                <span>הועתק!</span>
              </motion.div>
            ) : (
              <motion.div
                key="copy"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
                className="flex items-center gap-2"
              >
                <Copy className="w-5 h-5" />
                <span>העתק</span>
              </motion.div>
            )}
          </AnimatePresence>
        </Button>
        
        <Button
          onClick={shareRoute}
          className="bg-gradient-to-r from-blue-500 to-emerald-500 hover:from-blue-600 hover:to-emerald-600 text-white border-0 h-12 rounded-xl"
        >
          <Share2 className="w-5 h-5 ml-2" />
          שתף
        </Button>
      </div>
    </div>
  );
}