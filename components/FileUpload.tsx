import React, { useRef, useState } from 'react';
import { Upload, X, Pencil } from 'lucide-react';

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  accept?: string;
  label?: string;
  previewUrl?: string;
  onClear?: () => void;
  onEdit?: () => void;
}

export const FileUpload: React.FC<FileUploadProps> = ({ 
  onFileSelect, 
  accept = "image/*", 
  label = "Upload Image",
  previewUrl,
  onClear,
  onEdit
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleClick = () => {
    inputRef.current?.click();
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onFileSelect(e.target.files[0]);
    }
  };

  if (previewUrl) {
    return (
      <div className="relative w-full aspect-video bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 overflow-hidden group">
        <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
        
        <div className="absolute top-2 right-2 flex gap-2">
           {onEdit && (
             <button 
               onClick={(e) => { e.stopPropagation(); onEdit(); }}
               className="bg-white dark:bg-black p-1.5 rounded-full shadow-md hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
               title="Edit Image"
             >
               <Pencil size={16} className="text-black dark:text-white" />
             </button>
           )}
           
           <button 
             onClick={(e) => { e.stopPropagation(); onClear?.(); }}
             className="bg-white dark:bg-black p-1.5 rounded-full shadow-md hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors group/clear"
             title="Remove Image"
           >
             <X size={16} className="text-black dark:text-white group-hover/clear:text-red-500" />
           </button>
        </div>
      </div>
    );
  }

  return (
    <div
      onClick={handleClick}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`
        w-full aspect-video flex flex-col items-center justify-center border-2 border-dashed 
        cursor-pointer transition-colors duration-200
        ${isDragging 
          ? 'border-black dark:border-white bg-neutral-50 dark:bg-neutral-800' 
          : 'border-neutral-200 dark:border-neutral-800 hover:border-neutral-400 dark:hover:border-neutral-600 hover:bg-neutral-50 dark:hover:bg-neutral-900'}
      `}
    >
      <input
        type="file"
        ref={inputRef}
        onChange={handleChange}
        accept={accept}
        className="hidden"
      />
      <Upload className="w-8 h-8 text-neutral-400 mb-2" />
      <span className="text-sm text-neutral-500 dark:text-neutral-400 font-medium">{label}</span>
      <span className="text-xs text-neutral-400 mt-1">Drag & drop or click to browse</span>
    </div>
  );
};