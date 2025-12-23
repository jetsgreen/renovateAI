import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, FileText, FolderArchive, CheckCircle } from 'lucide-react';
import { Button } from './Button';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onExport: (type: 'pdf' | 'zip') => void;
  isExporting: boolean;
}

export const ExportModal: React.FC<ExportModalProps> = ({ isOpen, onClose, onExport, isExporting }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      
      <motion.div 
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="relative bg-white dark:bg-neutral-900 w-full max-w-md p-8 rounded-2xl shadow-2xl border border-neutral-200 dark:border-neutral-800"
      >
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold dark:text-white">Export Project</h2>
          <button onClick={onClose} className="text-neutral-500 hover:text-black dark:hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>

        <p className="text-neutral-600 dark:text-neutral-400 mb-8">
          Choose a format to download your renovation details and assets.
        </p>

        <div className="space-y-4 mb-8">
          {/* PDF Option */}
          <button 
            onClick={() => onExport('pdf')}
            disabled={isExporting}
            className="w-full flex items-center p-4 border border-neutral-200 dark:border-neutral-800 rounded-xl hover:border-black dark:hover:border-white hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-all group"
          >
            <div className="w-12 h-12 bg-red-50 dark:bg-red-900/20 rounded-lg flex items-center justify-center mr-4 text-red-600 dark:text-red-400">
               <FileText size={24} />
            </div>
            <div className="text-left flex-grow">
               <h3 className="font-bold text-lg dark:text-white">Export as PDF</h3>
               <p className="text-xs text-neutral-500">Includes before/after images, prompt, and notes.</p>
            </div>
            <CheckCircle className="opacity-0 group-hover:opacity-100 text-black dark:text-white transition-opacity" size={20} />
          </button>

          {/* ZIP Option */}
          <button 
            onClick={() => onExport('zip')}
            disabled={isExporting}
            className="w-full flex items-center p-4 border border-neutral-200 dark:border-neutral-800 rounded-xl hover:border-black dark:hover:border-white hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-all group"
          >
            <div className="w-12 h-12 bg-blue-50 dark:bg-blue-900/20 rounded-lg flex items-center justify-center mr-4 text-blue-600 dark:text-blue-400">
               <FolderArchive size={24} />
            </div>
            <div className="text-left flex-grow">
               <h3 className="font-bold text-lg dark:text-white">Export as ZIP</h3>
               <p className="text-xs text-neutral-500">High-res images and metadata file separately.</p>
            </div>
             <CheckCircle className="opacity-0 group-hover:opacity-100 text-black dark:text-white transition-opacity" size={20} />
          </button>
        </div>

        <div className="flex justify-end">
          <Button variant="outline" onClick={onClose} disabled={isExporting}>
            Cancel
          </Button>
        </div>

        {isExporting && (
          <div className="absolute inset-0 bg-white/50 dark:bg-black/50 backdrop-blur-[2px] flex items-center justify-center rounded-2xl z-10">
             <div className="bg-white dark:bg-neutral-800 px-6 py-4 rounded-full shadow-lg flex items-center gap-3">
               <div className="animate-spin rounded-full h-5 w-5 border-2 border-black dark:border-white border-t-transparent"></div>
               <span className="font-medium dark:text-white">Preparing Export...</span>
             </div>
          </div>
        )}

      </motion.div>
    </div>
  );
};