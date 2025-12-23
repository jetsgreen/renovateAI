import React, { useEffect } from 'react';
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

export type SnackbarType = 'success' | 'error' | 'info';

interface SnackbarProps {
  message: string;
  type: SnackbarType;
  isVisible: boolean;
  onClose: () => void;
}

export const Snackbar: React.FC<SnackbarProps> = ({ message, type, isVisible, onClose }) => {
  // Auto-hide after 5 seconds
  useEffect(() => {
    if (isVisible) {
      const timer = setTimeout(() => {
        onClose();
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [isVisible, onClose]);

  const config = {
    success: {
      bg: 'bg-green-600 dark:bg-green-700',
      icon: <CheckCircle size={20} className="text-white" />
    },
    error: {
      bg: 'bg-red-600 dark:bg-red-700',
      icon: <AlertCircle size={20} className="text-white" />
    },
    info: {
      bg: 'bg-blue-600 dark:bg-blue-700',
      icon: <Info size={20} className="text-white" />
    }
  };

  const { bg, icon } = config[type] || config.info;

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: 50, x: '-50%' }}
          animate={{ opacity: 1, y: 0, x: '-50%' }}
          exit={{ opacity: 0, y: 20, x: '-50%' }}
          transition={{ duration: 0.3 }}
          className={`fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50 flex items-center gap-3 px-6 py-4 rounded-lg shadow-lg ${bg} text-white min-w-[320px] max-w-md`}
        >
          <div className="flex-shrink-0">{icon}</div>
          <p className="flex-grow text-sm font-medium">{message}</p>
          <button 
            onClick={onClose} 
            className="flex-shrink-0 ml-2 text-white/80 hover:text-white transition-colors"
            aria-label="Close notification"
          >
            <X size={18} />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};