import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { getProjectById, updateProject, deleteProject } from '../services/firebaseService';
import { Project } from '../types';
import { BeforeAfterSlider } from '../components/BeforeAfterSlider';
import { Button } from '../components/Button';
import { ExportModal } from '../components/ExportModal';
import { exportToPDF, exportToZIP } from '../utils/exportProject';
import { ArrowLeft, Calendar, Download, Trash2, Edit3, Check, Save } from 'lucide-react';
import { Snackbar, SnackbarType } from '../components/Snackbar';

export const ProjectDetail: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [savingNotes, setSavingNotes] = useState(false);
  const [notes, setNotes] = useState('');
  
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const [snackbar, setSnackbar] = useState<{ show: boolean; message: string; type: SnackbarType }>({
    show: false, message: '', type: 'info'
  });

  useEffect(() => {
    if (projectId) {
      loadProject(projectId);
    }
  }, [projectId]);

  const loadProject = async (id: string) => {
    setLoading(true);
    const data = await getProjectById(id);
    if (data) {
      setProject(data);
      setNotes(data.notes || '');
    } else {
      navigate('/saved-projects'); // Redirect if not found
    }
    setLoading(false);
  };

  const handleSaveNotes = async () => {
    if (!project?.id) return;
    setSavingNotes(true);
    try {
      await updateProject(project.id, { notes });
      setProject({ ...project, notes });
      setSnackbar({ show: true, message: "Notes saved successfully", type: 'success' });
    } catch (e) {
      setSnackbar({ show: true, message: "Failed to save notes", type: 'error' });
    } finally {
      setSavingNotes(false);
    }
  };

  const handleDelete = async () => {
    if (!project?.id) return;
    setIsDeleting(true);
    try {
      await deleteProject(project.id);
      navigate('/saved-projects');
    } catch (e) {
      setSnackbar({ show: true, message: "Failed to delete project", type: 'error' });
      setIsDeleting(false);
      setIsDeleteModalOpen(false);
    }
  };

  const handleExport = async (type: 'pdf' | 'zip') => {
    if (!project) return;
    setIsExporting(true);
    try {
      if (type === 'pdf') await exportToPDF(project);
      else await exportToZIP(project);
      setSnackbar({ show: true, message: "Export started", type: 'success' });
      setIsExportModalOpen(false);
    } catch (e) {
      console.error(e);
      setSnackbar({ show: true, message: "Export failed", type: 'error' });
    } finally {
      setIsExporting(false);
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-black dark:border-white"></div></div>;
  if (!project) return null;

  return (
    <div className="min-h-screen pt-8 pb-20 px-4 bg-white dark:bg-black transition-colors">
      <Snackbar 
        isVisible={snackbar.show} 
        message={snackbar.message} 
        type={snackbar.type} 
        onClose={() => setSnackbar(prev => ({ ...prev, show: false }))} 
      />

      <ExportModal 
        isOpen={isExportModalOpen} 
        onClose={() => setIsExportModalOpen(false)} 
        onExport={handleExport}
        isExporting={isExporting}
      />

      {/* Delete Confirmation */}
      {isDeleteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-neutral-900 p-6 rounded-xl shadow-2xl max-w-sm w-full border border-neutral-200 dark:border-neutral-800">
             <h3 className="text-xl font-bold mb-2 dark:text-white">Delete Project?</h3>
             <p className="text-neutral-500 mb-6">This action cannot be undone.</p>
             <div className="flex justify-end gap-3">
               <Button variant="outline" onClick={() => setIsDeleteModalOpen(false)}>Cancel</Button>
               <Button onClick={handleDelete} isLoading={isDeleting} className="bg-red-600 hover:bg-red-700 text-white border-none">Delete</Button>
             </div>
          </div>
        </div>
      )}

      <div className="container mx-auto max-w-5xl">
        {/* Nav */}
        <div className="flex items-center justify-between mb-8">
          <Link to="/saved-projects" className="flex items-center text-neutral-500 hover:text-black dark:hover:text-white transition-colors">
            <ArrowLeft size={20} className="mr-2" /> Back to Projects
          </Link>
          
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => setIsDeleteModalOpen(true)} className="border-red-200 text-red-500 hover:bg-red-50 hover:border-red-300 dark:border-red-900/50 dark:hover:bg-red-900/20">
              <Trash2 size={18} className="mr-2" /> Delete
            </Button>
            <Button onClick={() => setIsExportModalOpen(true)}>
              <Download size={18} className="mr-2" /> Export
            </Button>
          </div>
        </div>

        {/* Header */}
        <div className="mb-10">
          <h1 className="text-4xl font-bold tracking-tight text-black dark:text-white mb-4">{project.name || 'Untitled Project'}</h1>
          <div className="flex items-center gap-4 text-sm text-neutral-500">
             <span className="flex items-center"><Calendar size={14} className="mr-1.5"/> 
                {project.createdAt?.seconds 
                  ? new Date(project.createdAt.seconds * 1000).toLocaleDateString(undefined, { dateStyle: 'long' }) 
                  : 'Date unknown'}
             </span>
             <span className={`px-2 py-0.5 rounded text-xs font-semibold ${project.generatedImageUrl ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' : 'bg-gray-100 text-gray-800'}`}>
                {project.generatedImageUrl ? 'Renovated' : 'Draft'}
             </span>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          
          {/* Left Col: Visuals */}
          <div className="lg:col-span-2 space-y-8">
            {/* Slider */}
            <div className="bg-neutral-50 dark:bg-neutral-900 rounded-2xl p-1 border border-neutral-200 dark:border-neutral-800">
               {project.generatedImageUrl ? (
                 <BeforeAfterSlider 
                   originalUrl={project.originalImageUrl} 
                   generatedUrl={project.generatedImageUrl} 
                   className="aspect-square md:aspect-[4/3] shadow-lg"
                 />
               ) : (
                 <img src={project.originalImageUrl} alt="Original" className="w-full rounded-xl" />
               )}
            </div>

            {/* Prompt Section */}
            <div className="bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800 p-6 rounded-2xl">
               <h3 className="text-lg font-bold mb-3 dark:text-white">Prompt Used</h3>
               <p className="text-neutral-600 dark:text-neutral-300 leading-relaxed italic border-l-2 border-black dark:border-white pl-4">
                 "{project.prompt}"
               </p>
            </div>

            {/* Materials Gallery */}
            {project.materialUrls && project.materialUrls.length > 0 && (
               <div className="bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800 p-6 rounded-2xl">
                 <h3 className="text-lg font-bold mb-4 dark:text-white">Materials & Inspirations</h3>
                 <div className="grid grid-cols-3 sm:grid-cols-4 gap-4">
                   {project.materialUrls.map((url, i) => (
                     <div key={i} className="aspect-square rounded-lg overflow-hidden border border-neutral-200 dark:border-neutral-700">
                        <img src={url} alt={`Material ${i}`} className="w-full h-full object-cover hover:scale-110 transition-transform duration-500"/>
                     </div>
                   ))}
                 </div>
               </div>
            )}
          </div>

          {/* Right Col: Notes & Details */}
          <div className="space-y-6">
            <div className="sticky top-24">
              <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 p-6 rounded-2xl shadow-sm">
                 <div className="flex items-center justify-between mb-4">
                   <h3 className="text-lg font-bold dark:text-white flex items-center gap-2">
                     <Edit3 size={18} /> Project Notes
                   </h3>
                   {savingNotes && <span className="text-xs text-neutral-400">Saving...</span>}
                 </div>
                 
                 <textarea
                   value={notes}
                   onChange={(e) => setNotes(e.target.value)}
                   placeholder="Add specific measurements, contractor notes, or design ideas here..."
                   className="w-full h-64 p-4 bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl focus:border-black dark:focus:border-white outline-none resize-none text-sm transition-colors mb-4 text-black dark:text-white"
                 />
                 
                 <Button onClick={handleSaveNotes} disabled={savingNotes} className="w-full">
                   {savingNotes ? 'Saving...' : 'Save Notes'}
                 </Button>
              </div>

              {project.description && (
                <div className="mt-6 p-6 bg-neutral-50 dark:bg-neutral-900/50 rounded-2xl">
                   <h4 className="text-sm font-semibold mb-2 text-neutral-500 uppercase tracking-wider">Description</h4>
                   <p className="text-neutral-800 dark:text-neutral-200">{project.description}</p>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};