import React from 'react';
import { motion } from 'framer-motion';
import { Project } from '../types';
import { Calendar, ArrowRight, Maximize2 } from 'lucide-react';
import { Link } from 'react-router-dom';

interface ProjectCardProps {
  project: Project;
  onImageClick?: (e: React.MouseEvent, imageUrl: string) => void;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({ project, onImageClick }) => {
  const dateStr = project.createdAt?.seconds 
    ? new Date(project.createdAt.seconds * 1000).toLocaleDateString(undefined, {
        month: 'short', day: 'numeric', year: 'numeric'
      }) 
    : 'Unknown Date';

  const imageUrl = project.generatedImageUrl || project.originalImageUrl;

  const handleImageClick = (e: React.MouseEvent) => {
    if (onImageClick) {
      e.preventDefault(); // Prevent Link navigation
      e.stopPropagation(); // Stop event bubbling
      onImageClick(e, imageUrl);
    }
  };

  return (
    <Link to={`/saved-projects/${project.id}`} className="block h-full">
      <motion.div 
        whileHover={{ y: -5, boxShadow: "0 10px 30px -10px rgba(0,0,0,0.15)" }}
        className="group relative bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl overflow-hidden transition-colors h-full flex flex-col"
      >
        {/* Thumbnail Area */}
        <div 
          className="relative aspect-[4/3] overflow-hidden bg-neutral-100 dark:bg-neutral-800 cursor-zoom-in"
          onClick={handleImageClick}
        >
          <img 
            src={imageUrl} 
            alt={project.name}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 dark:group-hover:bg-white/5 transition-colors duration-300" />
          
          {/* Zoom Indicator Overlay */}
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
            <div className="bg-black/60 text-white p-2 rounded-full backdrop-blur-sm shadow-lg transform scale-90 group-hover:scale-100 transition-transform">
              <Maximize2 size={20} />
            </div>
          </div>

          {/* Status Badge */}
          <div className="absolute top-3 right-3 bg-white/90 dark:bg-black/90 backdrop-blur-sm px-2 py-1 rounded text-xs font-semibold text-black dark:text-white shadow-sm pointer-events-none">
             {project.generatedImageUrl ? 'Renovated' : 'Draft'}
          </div>
        </div>

        {/* Content */}
        <div className="p-5 flex flex-col flex-grow">
          <h3 className="text-lg font-bold text-black dark:text-white mb-1 line-clamp-1 group-hover:text-neutral-600 dark:group-hover:text-neutral-300 transition-colors">
            {project.name || 'Untitled Project'}
          </h3>
          
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mb-4 line-clamp-2 min-h-[2.5em]">
            {project.description || project.prompt || 'No description provided.'}
          </p>
          
          <div className="mt-auto flex items-center justify-between pt-4 border-t border-neutral-100 dark:border-neutral-800">
            <div className="flex items-center text-xs text-neutral-400 font-medium">
              <Calendar size={12} className="mr-1.5" />
              {dateStr}
            </div>
            
            <div className="flex items-center text-xs font-bold text-black dark:text-white opacity-0 group-hover:opacity-100 transition-opacity transform translate-x-2 group-hover:translate-x-0">
              View Details <ArrowRight size={12} className="ml-1" />
            </div>
          </div>
        </div>
      </motion.div>
    </Link>
  );
};