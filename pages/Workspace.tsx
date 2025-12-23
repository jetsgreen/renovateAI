import React, { useState, useEffect, useRef } from 'react';
import { auth } from '../firebase/config';
import { updateProfile } from 'firebase/auth';
import { generateRemodel, optimizePrompt } from '../services/geminiService';
import { saveProject, getUserProjects, updateProject, deleteProject, subscribeToUserProfile, deductCredits } from '../services/firebaseService';
import { FileUpload } from '../components/FileUpload';
import { Button } from '../components/Button';
import { Tooltip } from '../components/Tooltip';
import { Snackbar, SnackbarType } from '../components/Snackbar';
import { ImageEditor } from '../components/ImageEditor';
import { Project, UserProfile } from '../types';
import { Plus, History as HistoryIcon, Download, Sparkles, Lightbulb, ChevronDown, ChevronUp, Trash2, Pencil, Save, AlertTriangle, RefreshCw, User, Layers, Monitor, Smartphone, Layout, Square } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

export const Workspace: React.FC = () => {
  // State
  const [baseImage, setBaseImage] = useState<File | null>(null);
  const [baseImagePreview, setBaseImagePreview] = useState<string | null>(null);
  
  const [materialFiles, setMaterialFiles] = useState<File[]>([]);
  const [materialPreviews, setMaterialPreviews] = useState<string[]>([]);
  
  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState('1:1');
  
  // Project Metadata State
  const [projectName, setProjectName] = useState('Untitled Project');
  const [projectDescription, setProjectDescription] = useState('');
  const [currentProjectId, setCurrentProjectId] = useState<string | null>(null);
  const [isEditingName, setIsEditingName] = useState(false);

  const [isGenerating, setIsGenerating] = useState(false);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  
  const [history, setHistory] = useState<Project[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [showBestPractices, setShowBestPractices] = useState(true);

  // Editor State
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  
  // Delete Confirmation State
  const [projectToDelete, setProjectToDelete] = useState<string | null>(null);
  
  // Clear Workspace Confirmation State
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  // Profile Modal State
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [profileDisplayName, setProfileDisplayName] = useState('');
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);

  // User Balance State
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);

  // Snackbar State
  const [snackbar, setSnackbar] = useState<{ show: boolean; message: string; type: SnackbarType }>({
    show: false,
    message: '',
    type: 'info'
  });

  const location = useLocation();
  const nameInputRef = useRef<HTMLInputElement>(null);

  // Check for Payment Status on Mount
  useEffect(() => {
    if (location.state?.paymentStatus === 'success') {
       showNotification("Payment Successful", "success");
       // Clear state so it doesn't persist on refresh/navigation
       window.history.replaceState({}, '');
    } else if (location.state?.paymentStatus === 'failure') {
       showNotification("Payment Failed", "error");
       window.history.replaceState({}, '');
    }
  }, [location]);

  // Load history and subscribe to profile on mount
  useEffect(() => {
    if (auth.currentUser) {
      loadHistory();
      setProfileDisplayName(auth.currentUser.displayName || '');
      
      const unsubscribe = subscribeToUserProfile(auth.currentUser.uid, (profile) => {
        setUserProfile(profile);
      });
      return () => unsubscribe();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auth.currentUser]);

  // Focus input when editing name
  useEffect(() => {
    if (isEditingName && nameInputRef.current) {
      nameInputRef.current.focus();
    }
  }, [isEditingName]);

  const loadHistory = async () => {
    if (auth.currentUser) {
      const projects = await getUserProjects(auth.currentUser.uid);
      setHistory(projects);
    }
  };

  const showNotification = (message: string, type: SnackbarType = 'info') => {
    setSnackbar({ show: true, message, type });
  };

  const handleBaseImageSelect = (file: File) => {
    setBaseImage(file);
    const reader = new FileReader();
    reader.onloadend = () => setBaseImagePreview(reader.result as string);
    reader.readAsDataURL(file);
    // Clear generated image if new base is uploaded
    setGeneratedImage(null);
    setCurrentProjectId(null); // Reset current project ID as we are starting fresh or branching
  };

  const handleMaterialSelect = (file: File) => {
    const newFiles = [...materialFiles, file];
    setMaterialFiles(newFiles);
    
    const reader = new FileReader();
    reader.onloadend = () => setMaterialPreviews([...materialPreviews, reader.result as string]);
    reader.readAsDataURL(file);
  };

  const removeMaterial = (index: number) => {
    setMaterialFiles(materialFiles.filter((_, i) => i !== index));
    setMaterialPreviews(materialPreviews.filter((_, i) => i !== index));
  };

  const handleEditedImageSave = (file: File) => {
    handleBaseImageSelect(file);
    setIsEditorOpen(false);
    showNotification("Image updated successfully", "success");
  };

  const handleRemix = async () => {
    if (!generatedImage) return;

    try {
      let file: File;

      if (generatedImage.startsWith('data:')) {
        // Handle Data URL manually to avoid fetch issues with large strings or browser quirks
        const byteString = atob(generatedImage.split(',')[1]);
        const mimeString = generatedImage.split(',')[0].split(':')[1].split(';')[0];
        const ab = new ArrayBuffer(byteString.length);
        const ia = new Uint8Array(ab);
        for (let i = 0; i < byteString.length; i++) {
          ia[i] = byteString.charCodeAt(i);
        }
        const blob = new Blob([ab], { type: mimeString });
        file = new File([blob], "remix_base.png", { type: mimeString });
      } else {
        // Handle Remote URL (Cloud Storage)
        try {
            const response = await fetch(generatedImage);
            if (!response.ok) throw new Error("Network response was not ok");
            const blob = await response.blob();
            file = new File([blob], "remix_base.png", { type: blob.type || "image/png" });
        } catch (fetchError) {
             console.error("Fetch failed, likely CORS", fetchError);
             throw new Error("Cannot remix saved projects locally due to security (CORS). Try remixing immediately after generation.");
        }
      }

      // Use the helper to set it as the new base image
      handleBaseImageSelect(file);
      
      showNotification("Image ready for remixing. Adjust your prompt and generate again!", "success");
      
      // Scroll to top to see the new base image
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error: any) {
      console.error("Remix error:", error);
      showNotification(error.message || "Failed to prepare image for remix.", "error");
    }
  };

  const handleGenerate = async () => {
    if (!baseImage || !prompt || !auth.currentUser) return;

    // Check Balance
    const balance = userProfile?.balanceCents || 0;
    if (balance <= 0) {
      showNotification("Insufficient credits. Please add funds to generate.", "error");
      return;
    }

    setIsGenerating(true);
    try {
      // 1. Generate Image via Gemini with selected aspect ratio
      const resultBase64 = await generateRemodel(baseImage, materialFiles, prompt, aspectRatio);
      setGeneratedImage(resultBase64);

      // 2. Save to Firebase (Create new entry always for generation history)
      const newProjectId = await saveProject(
        auth.currentUser.uid,
        baseImage,
        materialFiles,
        prompt,
        resultBase64,
        projectName,
        projectDescription
      );
      
      // 3. Deduct Credits ($1.00 = 100 cents)
      // Pass the newProjectId so the credit deduction is linked to this specific project
      await deductCredits(auth.currentUser.uid, 100, newProjectId);

      setCurrentProjectId(newProjectId);

      // 4. Refresh History
      loadHistory();
      showNotification("Remodel generated successfully!", "success");
    } catch (error: any) {
      console.error(error);
      
      let errorMessage = "Failed to generate remodel. Please try a different prompt or image.";
      const errString = error.message || error.toString();
      
      if (errString.includes("SAFETY")) {
        errorMessage = "The AI flagged your request as unsafe. Please try a different prompt or image.";
      } else if (errString.includes("429") || errString.includes("quota")) {
        errorMessage = "Service is busy. Please wait a moment before trying again.";
      } else if (errString.includes("RECITATION")) {
        errorMessage = "The result was blocked due to copyright checks. Please try modifying your prompt.";
      } else if (errString.includes("INVALID_ARGUMENT")) {
        errorMessage = "The provided image or prompt format is invalid.";
      } else if (errString.includes("503") || errString.includes("500")) {
        errorMessage = "AI service is temporarily unavailable. Please try again later.";
      }

      showNotification(errorMessage, "error");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleUpdateProjectInfo = async () => {
    if (!currentProjectId) return;

    try {
      await updateProject(currentProjectId, {
        name: projectName,
        description: projectDescription
      });
      loadHistory(); // Refresh history list to show new name
      showNotification("Project details updated", "success");
      setIsEditingName(false);
    } catch (error) {
      console.error("Error updating project:", error);
      showNotification("Failed to save changes", "error");
    }
  };

  const handleOptimizePrompt = async () => {
    if (!prompt.trim()) return;
    setIsOptimizing(true);
    try {
      const optimized = await optimizePrompt(prompt);
      setPrompt(optimized);
      showNotification("Prompt optimized!", "success");
    } catch (error) {
      console.error(error);
      showNotification("Could not optimize prompt. Try manually.", "error");
    } finally {
      setIsOptimizing(false);
    }
  };

  const handleLoadProject = (project: Project) => {
     setCurrentProjectId(project.id || null);
     setProjectName(project.name || 'Untitled Project');
     setProjectDescription(project.description || '');
     
     setGeneratedImage(project.generatedImageUrl || null);
     setBaseImagePreview(project.originalImageUrl);
     setPrompt(project.prompt);
     
     // Reset files since we can't easily convert URLs back to File objects for re-upload without fetching
     // For this version, we will just show the previews and allow users to start "fresh" if they upload new files
     setBaseImage(null); 
     setMaterialFiles([]);
     setMaterialPreviews(project.materialUrls || []);
     
     setShowHistory(false);
     showNotification(`Loaded "${project.name || 'Project'}"`, "info");
  };

  const initiateDeleteProject = (e: React.MouseEvent, projectId: string) => {
    e.stopPropagation();
    setProjectToDelete(projectId);
  };

  const confirmDeleteProject = async () => {
    if (!projectToDelete) return;
    
    try {
      await deleteProject(projectToDelete);
      
      // If we deleted the currently active project, reset the workspace
      if (currentProjectId === projectToDelete) {
           setBaseImage(null);
           setBaseImagePreview(null);
           setMaterialFiles([]);
           setMaterialPreviews([]);
           setGeneratedImage(null);
           setPrompt('');
           setProjectName('Untitled Project');
           setProjectDescription('');
           setCurrentProjectId(null);
      }
      
      await loadHistory();
      showNotification("Project deleted", "success");
    } catch (error) {
      console.error(error);
      showNotification("Failed to delete project", "error");
    } finally {
      setProjectToDelete(null);
    }
  };

  const handleReset = () => {
    setBaseImage(null);
    setBaseImagePreview(null);
    setMaterialFiles([]);
    setMaterialPreviews([]);
    setPrompt('');
    setProjectName('Untitled Project');
    setProjectDescription('');
    setCurrentProjectId(null);
    setGeneratedImage(null);
    setShowClearConfirm(false);
    showNotification("Workspace cleared. Ready for a new project.", "info");
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) return;
    
    setIsUpdatingProfile(true);
    try {
      await updateProfile(auth.currentUser, {
        displayName: profileDisplayName
      });
      showNotification("Profile updated successfully", "success");
      setShowProfileModal(false);
    } catch (error) {
      console.error("Error updating profile:", error);
      showNotification("Failed to update profile", "error");
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  const aspectRatioOptions = [
    { label: "1:1", icon: <Square size={16} /> },
    { label: "16:9", icon: <Monitor size={16} /> },
    { label: "9:16", icon: <Smartphone size={16} /> },
    { label: "4:3", icon: <Layout size={16} /> },
    { label: "3:4", icon: <Layout size={16} className="rotate-90" /> },
  ];

  const hasCredits = (userProfile?.balanceCents || 0) > 0;

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <Snackbar 
        isVisible={snackbar.show}
        message={snackbar.message}
        type={snackbar.type}
        onClose={() => setSnackbar(prev => ({ ...prev, show: false }))}
      />

      {isEditorOpen && baseImagePreview && (
        <ImageEditor 
          imageSrc={baseImagePreview} 
          onSave={handleEditedImageSave}
          onCancel={() => setIsEditorOpen(false)}
        />
      )}

      {/* Delete Confirmation Modal */}
      {projectToDelete && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
           <div className="bg-white dark:bg-neutral-900 p-6 rounded-xl shadow-2xl max-w-sm w-full border border-neutral-200 dark:border-neutral-800 animate-in fade-in zoom-in duration-200">
              <div className="flex items-center gap-3 mb-3 text-red-600 dark:text-red-500">
                <AlertTriangle size={24} />
                <h3 className="text-lg font-bold dark:text-white">Delete Project?</h3>
              </div>
              <p className="text-neutral-600 dark:text-neutral-400 mb-6 text-sm leading-relaxed">
                Are you sure you want to delete this project? This action cannot be undone.
              </p>
              <div className="flex justify-end gap-3">
                <Button variant="outline" onClick={() => setProjectToDelete(null)} className="py-2 px-4 text-sm">Cancel</Button>
                <Button onClick={confirmDeleteProject} className="bg-red-600 hover:bg-red-700 dark:bg-red-600 dark:hover:bg-red-700 border-transparent text-white py-2 px-4 text-sm">Delete</Button>
              </div>
           </div>
        </div>
      )}

      {/* Clear Confirmation Modal */}
      {showClearConfirm && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
           <div className="bg-white dark:bg-neutral-900 p-6 rounded-xl shadow-2xl max-w-sm w-full border border-neutral-200 dark:border-neutral-800 animate-in fade-in zoom-in duration-200">
              <div className="flex items-center gap-3 mb-3 text-neutral-800 dark:text-white">
                <RefreshCw size={24} />
                <h3 className="text-lg font-bold">Start Over?</h3>
              </div>
              <p className="text-neutral-600 dark:text-neutral-400 mb-6 text-sm leading-relaxed">
                This will clear your current workspace and any unsaved changes. Are you sure?
              </p>
              <div className="flex justify-end gap-3">
                <Button variant="outline" onClick={() => setShowClearConfirm(false)} className="py-2 px-4 text-sm">Cancel</Button>
                <Button onClick={handleReset} className="bg-black text-white hover:bg-neutral-800 dark:bg-white dark:text-black py-2 px-4 text-sm">Start New</Button>
              </div>
           </div>
        </div>
      )}

      {/* Profile Modal */}
      {showProfileModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
           <div className="bg-white dark:bg-neutral-900 p-6 rounded-xl shadow-2xl max-w-md w-full border border-neutral-200 dark:border-neutral-800 animate-in fade-in zoom-in duration-200">
              <div className="flex items-center gap-3 mb-6 text-neutral-800 dark:text-white">
                <User size={24} />
                <h3 className="text-lg font-bold">Edit Profile</h3>
              </div>
              
              <form onSubmit={handleUpdateProfile} className="space-y-4">
                 <div className="space-y-2">
                   <label className="text-sm font-medium text-neutral-600 dark:text-neutral-400">Email</label>
                   <input 
                     type="text" 
                     value={auth.currentUser?.email || ''} 
                     disabled
                     className="w-full p-3 bg-neutral-100 dark:bg-neutral-800 text-neutral-500 dark:text-neutral-400 border border-transparent rounded-none focus:outline-none cursor-not-allowed"
                   />
                 </div>
                 
                 <div className="space-y-2">
                   <label className="text-sm font-medium text-neutral-600 dark:text-neutral-400">Display Name</label>
                   <input 
                     type="text" 
                     value={profileDisplayName} 
                     onChange={(e) => setProfileDisplayName(e.target.value)}
                     className="w-full p-3 bg-white dark:bg-neutral-900 text-black dark:text-white border border-neutral-200 dark:border-neutral-800 focus:border-black dark:focus:border-white focus:outline-none transition-colors"
                     placeholder="Enter your name"
                   />
                 </div>

                 <div className="flex justify-end gap-3 pt-4">
                   <Button type="button" variant="outline" onClick={() => setShowProfileModal(false)} className="py-2 px-4 text-sm">Cancel</Button>
                   <Button type="submit" isLoading={isUpdatingProfile} className="bg-black text-white hover:bg-neutral-800 dark:bg-white dark:text-black py-2 px-4 text-sm">Save Changes</Button>
                 </div>
              </form>
           </div>
        </div>
      )}

      {/* Header Section with Editable Name */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div className="flex-1 w-full md:w-auto">
          <div className="flex items-center gap-2 group">
            {isEditingName ? (
              <input 
                ref={nameInputRef}
                type="text" 
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                onBlur={handleUpdateProjectInfo}
                onKeyDown={(e) => e.key === 'Enter' && handleUpdateProjectInfo()}
                className="text-3xl font-bold tracking-tight bg-transparent text-black dark:text-white border-b border-black dark:border-white focus:outline-none w-full md:w-auto min-w-[200px]"
                placeholder="Project Name"
              />
            ) : (
              <h1 
                onClick={() => setIsEditingName(true)}
                className="text-3xl font-bold tracking-tight dark:text-white cursor-pointer hover:opacity-70 transition-opacity flex items-center gap-3"
                title="Click to rename"
              >
                {projectName}
                <Pencil size={20} className="opacity-0 group-hover:opacity-100 text-neutral-400 transition-opacity" />
              </h1>
            )}
          </div>
          <div className="mt-2">
            <input 
              type="text"
              value={projectDescription}
              onChange={(e) => setProjectDescription(e.target.value)}
              onBlur={() => currentProjectId && handleUpdateProjectInfo()}
              placeholder="Add a description (optional)..."
              className="bg-transparent text-sm text-neutral-500 dark:text-neutral-400 focus:text-black dark:focus:text-white focus:outline-none w-full border-none p-0 placeholder:text-neutral-400"
            />
          </div>
        </div>

        <div className="flex gap-3 w-full md:w-auto items-center">
          {/* Balance Indicator */}
          <Link to="/billing">
             <div className={`px-3 py-2 rounded-lg border ${hasCredits ? 'bg-white dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800' : 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-600 dark:text-red-400'} flex flex-col items-end`}>
               <span className="text-[10px] uppercase font-bold text-neutral-400">Credits</span>
               <span className="text-sm font-bold">${((userProfile?.balanceCents || 0) / 100).toFixed(2)}</span>
             </div>
          </Link>

          <Tooltip label="Start a new project" position="bottom">
            <Button variant="outline" onClick={() => setShowClearConfirm(true)} className="flex items-center gap-2">
              <RefreshCw size={18} /> <span className="hidden sm:inline">New</span>
            </Button>
          </Tooltip>
          
          {currentProjectId && (
             <Button 
               variant="secondary" 
               onClick={handleUpdateProjectInfo} 
               className="flex items-center gap-2"
               title="Save project details"
             >
               <Save size={18} /> <span className="hidden sm:inline">Save Info</span>
             </Button>
          )}

          <Tooltip label="View past projects" position="bottom">
            <Button variant="outline" onClick={() => setShowHistory(!showHistory)} className="flex items-center gap-2">
              <HistoryIcon size={18} /> History
            </Button>
          </Tooltip>

          <Tooltip label="Edit Profile" position="bottom">
            <Button variant="outline" onClick={() => setShowProfileModal(true)} className="flex items-center justify-center p-3">
              <User size={18} />
            </Button>
          </Tooltip>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Left Column: Controls */}
        <div className="w-full lg:w-1/3 space-y-8">

          {/* Best Practices Section */}
          <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg overflow-hidden shadow-sm transition-colors">
             <button 
               onClick={() => setShowBestPractices(!showBestPractices)}
               className="w-full flex items-center justify-between p-4 bg-neutral-50 dark:bg-neutral-800 hover:bg-neutral-100 dark:hover:bg-neutral-700 transition-colors"
             >
               <span className="font-semibold flex items-center gap-2 text-sm dark:text-white">
                 <Lightbulb size={16} className="text-yellow-600 dark:text-yellow-400"/> Tips for Best Results
               </span>
               {showBestPractices ? <ChevronUp size={16} className="dark:text-white"/> : <ChevronDown size={16} className="dark:text-white"/>}
             </button>
             {showBestPractices && (
               <div className="p-4 text-sm text-neutral-600 dark:text-neutral-300 space-y-2 bg-white dark:bg-neutral-900">
                 <p className="flex gap-2 items-start"><span className="text-green-500 dark:text-green-400 font-bold">✓</span> Use a well-lit, straight-on photo of the room.</p>
                 <p className="flex gap-2 items-start"><span className="text-green-500 dark:text-green-400 font-bold">✓</span> Keep the room relatively tidy for cleaner overlays.</p>
                 <p className="flex gap-2 items-start"><span className="text-green-500 dark:text-green-400 font-bold">✓</span> Be specific with styles (e.g. "Minimalist", "Industrial").</p>
                 <p className="flex gap-2 items-start"><span className="text-green-500 dark:text-green-400 font-bold">✓</span> Mention material textures (e.g. "Matte finish", "Rough brick").</p>
               </div>
             )}
          </div>
          
          {/* 1. Base Image */}
          <div className="space-y-3">
             <h3 className="font-semibold text-lg flex items-center gap-2 dark:text-white">
                <span className="bg-black dark:bg-white text-white dark:text-black w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold">1</span>
                Current Space
             </h3>
             <FileUpload 
               onFileSelect={handleBaseImageSelect} 
               previewUrl={baseImagePreview || undefined}
               onClear={() => { setBaseImage(null); setBaseImagePreview(null); setCurrentProjectId(null); }}
               onEdit={baseImagePreview ? () => setIsEditorOpen(true) : undefined}
               label="Upload Room Photo"
             />
          </div>

          {/* 2. Materials */}
          <div className="space-y-3">
             <div className="flex justify-between items-center">
                <h3 className="font-semibold text-lg flex items-center gap-2 dark:text-white">
                    <span className="bg-black dark:bg-white text-white dark:text-black w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold">2</span>
                    Materials (Optional)
                </h3>
                {materialFiles.length > 0 && (
                  <span className="text-xs text-neutral-500 dark:text-neutral-400">{materialFiles.length} item{materialFiles.length !== 1 ? 's' : ''}</span>
                )}
             </div>

             <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-700">
                {/* Add Button */}
                <button 
                  onClick={() => document.getElementById('material-upload')?.click()}
                  className="flex-shrink-0 w-28 h-28 flex flex-col items-center justify-center border-2 border-dashed border-neutral-300 dark:border-neutral-700 hover:border-black dark:hover:border-white hover:bg-neutral-50 dark:hover:bg-neutral-900 transition-all rounded-xl group/add"
                >
                  <Plus className="text-neutral-400 group-hover/add:text-black dark:group-hover/add:text-white transition-colors" />
                  <span className="text-xs text-neutral-500 group-hover/add:text-black dark:group-hover/add:text-white mt-2 font-medium transition-colors">Add Image</span>
                </button>

                <input 
                  id="material-upload" 
                  type="file" 
                  multiple 
                  className="hidden" 
                  onChange={(e) => {
                    if (e.target.files) Array.from(e.target.files).forEach(handleMaterialSelect);
                  }} 
                />

                {/* Previews */}
                {materialPreviews.map((url, idx) => (
                  <div key={idx} className="relative flex-shrink-0 w-28 h-28 rounded-xl overflow-hidden border border-neutral-200 dark:border-neutral-700 group shadow-sm">
                    <img src={url} alt={`Material ${idx + 1}`} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                    
                    {/* Hover Overlay */}
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <button 
                        onClick={() => removeMaterial(idx)}
                        className="p-2 bg-white/10 backdrop-blur-md border border-white/20 text-white rounded-full hover:bg-red-500/80 hover:border-red-500 transition-all transform hover:scale-110"
                        title="Remove material"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}
             </div>
             
             {materialPreviews.length === 0 && (
                <p className="text-xs text-neutral-500 dark:text-neutral-500 pl-1">
                  Upload textures, paint colors, or furniture styles to guide the AI.
                </p>
             )}
          </div>

          {/* 3. Prompt */}
          <div className="space-y-3">
             <h3 className="font-semibold text-lg flex items-center gap-2 dark:text-white">
                <span className="bg-black dark:bg-white text-white dark:text-black w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold">3</span>
                Instruction
             </h3>
             <textarea
               className="w-full h-32 p-3 bg-neutral-100 dark:bg-neutral-900 text-black dark:text-white border border-neutral-200 dark:border-neutral-800 focus:border-black dark:focus:border-white outline-none resize-none placeholder:text-neutral-500 text-sm transition-colors"
               placeholder="Describe the remodel... e.g. 'Add a retro filter', 'Change floor to white oak', 'Modern farmhouse style'"
               value={prompt}
               onChange={(e) => setPrompt(e.target.value)}
             />
             <div className="flex justify-end">
               <button 
                 onClick={handleOptimizePrompt}
                 disabled={!prompt.trim() || isOptimizing}
                 className="flex items-center gap-2 text-xs font-medium text-purple-600 dark:text-purple-400 hover:text-purple-800 dark:hover:text-purple-300 disabled:opacity-50 transition-colors"
               >
                 {isOptimizing ? (
                   <span className="animate-pulse">Optimizing...</span>
                 ) : (
                   <>
                     <Sparkles size={14} /> Enhance Prompt with AI
                   </>
                 )}
               </button>
             </div>
          </div>
          
          {/* Aspect Ratio Selector */}
          <div className="space-y-3">
            <h3 className="font-semibold text-sm flex items-center gap-2 text-neutral-600 dark:text-neutral-300">
               Output Aspect Ratio
            </h3>
            <div className="flex gap-2 flex-wrap">
              {aspectRatioOptions.map((opt) => (
                <button
                  key={opt.label}
                  onClick={() => setAspectRatio(opt.label)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium border transition-all ${
                    aspectRatio === opt.label
                      ? 'bg-black text-white dark:bg-white dark:text-black border-transparent'
                      : 'bg-transparent text-neutral-600 dark:text-neutral-400 border-neutral-200 dark:border-neutral-700 hover:border-black dark:hover:border-white'
                  }`}
                >
                  {opt.icon}
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
             <Button 
              className="w-full" 
              onClick={handleGenerate} 
              disabled={!baseImage || !prompt || !hasCredits}
              isLoading={isGenerating}
             >
               {currentProjectId ? 'Generate New Version' : 'Generate Remodel ($1.00)'}
             </Button>
             
             {!hasCredits && (
               <Link to="/billing" className="block text-center text-xs text-red-500 hover:underline">
                 Insufficient credits. Add funds to generate.
               </Link>
             )}
          </div>

        </div>

        {/* Right Column: Result */}
        <div className="w-full lg:w-2/3 bg-neutral-50 dark:bg-neutral-900 min-h-[600px] flex flex-col items-center justify-center border border-neutral-200 dark:border-neutral-800 relative transition-colors">
          {generatedImage ? (
            <div className="relative w-full h-full flex items-center justify-center p-4">
              <img src={generatedImage} alt="Generated Remodel" className="max-w-full max-h-[80vh] shadow-lg" />
              
              <div className="absolute top-4 right-4 flex gap-2">
                 <Tooltip label="Remix: Use as new base" position="left">
                    <button 
                      onClick={handleRemix}
                      className="bg-white dark:bg-black p-2 rounded shadow hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors text-black dark:text-white"
                    >
                      <Layers size={20} />
                    </button>
                 </Tooltip>

                 <Tooltip label="Download Image" position="left">
                    <a 
                      href={generatedImage} 
                      download={`${projectName.replace(/\s+/g, '_')}_remodel.png`}
                      className="block bg-white dark:bg-black p-2 rounded shadow hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors text-black dark:text-white"
                    >
                      <Download size={20} />
                    </a>
                 </Tooltip>
              </div>
            </div>
          ) : (
            <div className="text-center text-neutral-400 p-8">
              <div className="mb-4 mx-auto w-16 h-16 border-2 border-dashed border-neutral-300 dark:border-neutral-700 rounded-full flex items-center justify-center">
                 <div className="w-8 h-8 bg-neutral-200 dark:bg-neutral-800 rounded-sm"></div>
              </div>
              <p>Your generated design will appear here.</p>
            </div>
          )}
        </div>
      </div>

      {/* History Drawer / Modal */}
      {showHistory && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-black/20 dark:bg-white/10 backdrop-blur-sm" onClick={() => setShowHistory(false)}></div>
          <div className="relative w-full max-w-md bg-white dark:bg-neutral-900 h-full shadow-2xl p-6 overflow-y-auto transition-colors">
             <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold dark:text-white">Project History</h2>
                <button onClick={() => setShowHistory(false)}><span className="text-2xl dark:text-white">&times;</span></button>
             </div>
             
             <div className="space-y-4">
               {history.length === 0 && <p className="text-neutral-500 text-center">No projects yet.</p>}
               {history.map((project) => (
                 <div 
                   key={project.id} 
                   onClick={() => handleLoadProject(project)}
                   className="relative flex gap-4 p-3 border border-neutral-100 dark:border-neutral-800 hover:border-black dark:hover:border-white cursor-pointer transition-colors group"
                 >
                   <img 
                      src={project.generatedImageUrl || project.originalImageUrl} 
                      alt="Thumbnail" 
                      className="w-20 h-20 object-cover bg-neutral-100 dark:bg-neutral-800 flex-shrink-0"
                   />
                   <div className="flex-1 min-w-0 pr-8">
                      <p className="font-bold text-sm text-black dark:text-white truncate">{project.name || 'Untitled Project'}</p>
                      {project.description && (
                        <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate mt-0.5">{project.description}</p>
                      )}
                      <p className="line-clamp-1 text-xs text-neutral-400 mt-2 italic">"{project.prompt}"</p>
                      <p className="text-[10px] text-neutral-400 mt-1">
                        {project.createdAt?.seconds ? new Date(project.createdAt.seconds * 1000).toLocaleDateString() : 'Just now'}
                      </p>
                   </div>
                   
                   <button 
                     onClick={(e) => project.id && initiateDeleteProject(e, project.id)}
                     className="absolute top-2 right-2 p-1.5 bg-white/80 dark:bg-black/80 backdrop-blur-sm text-neutral-400 hover:text-red-500 rounded-full opacity-0 group-hover:opacity-100 transition-all z-10"
                     title="Delete Project"
                   >
                     <Trash2 size={14} />
                   </button>
                 </div>
               ))}
             </div>
          </div>
        </div>
      )}

    </div>
  );
};