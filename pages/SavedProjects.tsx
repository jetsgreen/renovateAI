import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { auth } from '../firebase/config';
import { getUserProjects } from '../services/firebaseService';
import { Project } from '../types';
import { ProjectCard } from '../components/ProjectCard';
import { Input } from '../components/Input';
import { Search, Filter, ArrowUpDown, X, Download } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../components/Button';

export const SavedProjects: React.FC = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  
  // Lightbox state
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    if (auth.currentUser) {
      setLoading(true);
      const data = await getUserProjects(auth.currentUser.uid);
      setProjects(data);
      setLoading(false);
    }
  };

  const handleImageClick = (e: React.MouseEvent, imageUrl: string) => {
    setSelectedImage(imageUrl);
  };

  // Filter and Sort Logic
  const filteredProjects = projects
    .filter(p => 
      (p.name?.toLowerCase().includes(searchTerm.toLowerCase()) ?? false) ||
      (p.prompt?.toLowerCase().includes(searchTerm.toLowerCase()) ?? false)
    )
    .sort((a, b) => {
      const dateA = a.createdAt?.seconds || 0;
      const dateB = b.createdAt?.seconds || 0;
      return sortOrder === 'newest' ? dateB - dateA : dateA - dateB;
    });

  const toggleSort = () => {
    setSortOrder(prev => prev === 'newest' ? 'oldest' : 'newest');
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-black dark:border-white"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-8 px-4 pb-20 bg-neutral-50 dark:bg-black transition-colors">
      <div className="container mx-auto max-w-7xl">
        
        {/* Lightbox Modal */}
        <AnimatePresence>
          {selectedImage && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-sm flex items-center justify-center p-4"
              onClick={() => setSelectedImage(null)}
            >
              <div className="absolute top-4 right-4 flex gap-4 z-10">
                <a 
                  href={selectedImage}
                  download="image.png"
                  className="p-3 text-white/70 hover:text-white hover:bg-white/10 rounded-full transition-colors"
                  onClick={(e) => e.stopPropagation()}
                  title="Download Image"
                >
                  <Download size={24} />
                </a>
                <button 
                  className="p-3 text-white/70 hover:text-white hover:bg-white/10 rounded-full transition-colors"
                  onClick={() => setSelectedImage(null)}
                >
                  <X size={24} />
                </button>
              </div>

              <motion.img 
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                src={selectedImage} 
                alt="Enlarged view" 
                className="max-w-full max-h-[90vh] object-contain rounded shadow-2xl"
                onClick={(e) => e.stopPropagation()} 
              />
            </motion.div>
          )}
        </AnimatePresence>
        
        {/* Header & Controls */}
        <div className="flex flex-col md:flex-row justify-between items-end md:items-center mb-12 gap-6">
          <div>
            <h1 className="text-4xl font-bold tracking-tight text-black dark:text-white mb-2">
              Saved Projects
            </h1>
            <p className="text-neutral-500 dark:text-neutral-400">
              Manage your renovation history and drafts.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" size={18} />
              <input 
                type="text" 
                placeholder="Search projects..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-sm focus:border-black dark:focus:border-white outline-none transition-colors"
              />
            </div>
            
            <button 
              onClick={toggleSort}
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-sm font-medium hover:border-neutral-400 dark:hover:border-neutral-600 transition-colors"
            >
              <ArrowUpDown size={16} />
              {sortOrder === 'newest' ? 'Newest First' : 'Oldest First'}
            </button>
          </div>
        </div>

        {/* Grid */}
        {filteredProjects.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProjects.map((project) => (
              <ProjectCard 
                key={project.id} 
                project={project} 
                onImageClick={handleImageClick}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-24 bg-white dark:bg-neutral-900 rounded-2xl border border-dashed border-neutral-200 dark:border-neutral-800">
             <div className="mb-4 text-neutral-300 dark:text-neutral-700">
               <Filter size={48} className="mx-auto" />
             </div>
             <h3 className="text-xl font-medium text-black dark:text-white mb-2">No projects found</h3>
             <p className="text-neutral-500 mb-6 max-w-xs mx-auto">
               {searchTerm ? "Try adjusting your search terms." : "You haven't saved any renovations yet."}
             </p>
             {!searchTerm && (
               <Link to="/workspace">
                 <Button>Start Renovating</Button>
               </Link>
             )}
          </div>
        )}
      </div>
    </div>
  );
};