import React, { useState, useCallback } from 'react';
import Cropper from 'react-easy-crop';
import { RotateCw, ZoomIn, Check, X, Layout, Monitor } from 'lucide-react';
import { Button } from './Button';
import getCroppedImg from '../utils/canvasUtils';

interface ImageEditorProps {
  imageSrc: string;
  onSave: (file: File) => void;
  onCancel: () => void;
}

// Aspect ratio options
const ASPECTS = [
  { label: 'Free', value: undefined, icon: <Layout size={18} /> },
  { label: '16:9', value: 16 / 9, icon: <Monitor size={18} /> },
  { label: '4:3', value: 4 / 3, icon: <div className="w-4 h-3 border-2 border-current rounded-sm" /> },
  { label: '1:1', value: 1, icon: <div className="w-4 h-4 border-2 border-current rounded-sm" /> },
];

export const ImageEditor: React.FC<ImageEditorProps> = ({ imageSrc, onSave, onCancel }) => {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [aspect, setAspect] = useState<number | undefined>(undefined); // Default to Free
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<any>(null);
  const [isSaving, setIsSaving] = useState(false);

  const onCropComplete = useCallback((croppedArea: any, croppedAreaPixels: any) => {
    setCroppedAreaPixels(croppedAreaPixels);
  }, []);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const croppedImage = await getCroppedImg(
        imageSrc,
        croppedAreaPixels,
        rotation
      );
      if (croppedImage) {
        onSave(croppedImage);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] bg-black flex flex-col text-white animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex justify-between items-center px-6 py-4 bg-neutral-900 border-b border-neutral-800">
        <h3 className="text-lg font-medium">Edit Image</h3>
        <button onClick={onCancel} className="text-neutral-400 hover:text-white transition-colors">
          <X size={24} />
        </button>
      </div>

      {/* Cropper Container */}
      <div className="relative flex-grow bg-neutral-950 overflow-hidden">
        <Cropper
          image={imageSrc}
          crop={crop}
          zoom={zoom}
          rotation={rotation}
          aspect={aspect}
          onCropChange={setCrop}
          onCropComplete={onCropComplete}
          onZoomChange={setZoom}
          objectFit="contain"
          showGrid={true}
        />
      </div>

      {/* Controls */}
      <div className="bg-neutral-900 px-6 py-6 border-t border-neutral-800 space-y-6">
        <div className="flex flex-col gap-6 max-w-4xl mx-auto">
          
          <div className="flex flex-col md:flex-row items-center gap-8 justify-between">
            {/* Aspect Ratio Selector */}
            <div className="flex gap-2 bg-neutral-800 p-1 rounded-lg">
              {ASPECTS.map((opt) => (
                <button
                  key={opt.label}
                  onClick={() => setAspect(opt.value)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-all ${
                    aspect === opt.value 
                      ? 'bg-neutral-700 text-white shadow-sm' 
                      : 'text-neutral-400 hover:text-white hover:bg-neutral-700/50'
                  }`}
                  title={`Aspect Ratio: ${opt.label}`}
                >
                  {opt.icon}
                  <span className="hidden sm:inline">{opt.label}</span>
                </button>
              ))}
            </div>

            {/* Rotate Control */}
            <div className="flex items-center">
              <Button 
                  variant="secondary" 
                  onClick={() => setRotation((r) => (r + 90) % 360)}
                  className="py-2 px-4 h-10 text-sm bg-neutral-800 text-white border-neutral-700 hover:bg-neutral-700 dark:bg-neutral-800 dark:text-white dark:hover:bg-neutral-700"
                  title="Rotate 90 degrees"
              >
                <RotateCw size={16} className="mr-2" /> Rotate
              </Button>
            </div>
          </div>

          {/* Zoom Slider */}
          <div className="flex items-center gap-4 w-full bg-neutral-800/50 p-3 rounded-lg border border-neutral-800">
            <ZoomIn className="text-neutral-400" size={18} />
            <input
              type="range"
              value={zoom}
              min={1}
              max={3}
              step={0.1}
              aria-labelledby="Zoom"
              onChange={(e) => setZoom(Number(e.target.value))}
              className="w-full h-1 bg-neutral-600 rounded-lg appearance-none cursor-pointer accent-white"
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 max-w-4xl mx-auto pt-2">
          <Button variant="outline" onClick={onCancel} className="border-neutral-600 text-neutral-300 hover:border-white hover:text-white hover:bg-transparent">
            Cancel
          </Button>
          <Button onClick={handleSave} isLoading={isSaving} className="bg-white text-black hover:bg-neutral-200 border-none">
            <Check size={18} className="mr-2" /> Done
          </Button>
        </div>
      </div>
    </div>
  );
};