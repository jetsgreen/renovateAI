import React, { useState, useRef, useEffect } from 'react';
import { ChevronsLeftRight } from 'lucide-react';

interface BeforeAfterSliderProps {
  originalUrl: string;
  generatedUrl: string;
  className?: string;
}

export const BeforeAfterSlider: React.FC<BeforeAfterSliderProps> = ({ originalUrl, generatedUrl, className }) => {
  const [sliderPosition, setSliderPosition] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (event: React.MouseEvent | React.TouchEvent) => {
    if (!isDragging || !containerRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();
    const clientX = 'touches' in event ? event.touches[0].clientX : event.clientX;
    
    // Calculate percentage (clamped between 0 and 100)
    const position = ((clientX - rect.left) / rect.width) * 100;
    setSliderPosition(Math.min(Math.max(position, 0), 100));
  };

  const handleInteractionStart = () => setIsDragging(true);
  const handleInteractionEnd = () => setIsDragging(false);

  useEffect(() => {
    document.addEventListener('mouseup', handleInteractionEnd);
    document.addEventListener('touchend', handleInteractionEnd);
    return () => {
      document.removeEventListener('mouseup', handleInteractionEnd);
      document.removeEventListener('touchend', handleInteractionEnd);
    };
  }, []);

  const defaultClasses = "aspect-video md:aspect-[16/9] lg:aspect-[2/1]";
  const containerClasses = className || defaultClasses;

  return (
    <div 
      ref={containerRef}
      className={`relative w-full rounded-2xl overflow-hidden select-none cursor-col-resize shadow-lg group border border-neutral-200 dark:border-neutral-800 ${containerClasses}`}
      onMouseMove={handleMouseMove}
      onTouchMove={handleMouseMove}
      onMouseDown={handleInteractionStart}
      onTouchStart={handleInteractionStart}
    >
      {/* Background Image (Original) - Shows on Right */}
      <img 
        src={originalUrl} 
        alt="Original" 
        className="absolute inset-0 w-full h-full object-cover"
        draggable={false}
      />
      
      {/* Label Original */}
      <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-md text-white px-3 py-1 text-xs font-bold rounded pointer-events-none">
        Original
      </div>

      {/* Foreground Image (Generated) - Shows on Left (clipped) */}
      <div 
        className="absolute inset-0 overflow-hidden"
        style={{ width: `${sliderPosition}%` }}
      >
        <img 
          src={generatedUrl} 
          alt="Renovated" 
          className="absolute inset-0 w-full h-full object-cover max-w-none"
          // We must set width to the container's width to match overlay
          style={{ width: containerRef.current ? containerRef.current.offsetWidth : '100%' }}
          draggable={false}
        />
      </div>

      {/* Label Generated */}
      <div 
        className="absolute top-4 left-4 bg-white/80 dark:bg-black/80 backdrop-blur-md text-black dark:text-white px-3 py-1 text-xs font-bold rounded pointer-events-none"
        style={{ opacity: sliderPosition > 10 ? 1 : 0 }}
      >
        Renovated
      </div>

      {/* Slider Handle */}
      <div 
        className="absolute inset-y-0 w-1 bg-white cursor-col-resize shadow-[0_0_10px_rgba(0,0,0,0.5)] z-10"
        style={{ left: `${sliderPosition}%` }}
      >
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 bg-white rounded-full shadow-lg flex items-center justify-center">
          <ChevronsLeftRight size={16} className="text-black" />
        </div>
      </div>
    </div>
  );
};