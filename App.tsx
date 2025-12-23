import React, { useEffect, useState } from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './firebase/config';
import { createUserDocument } from './services/firebaseService';
import { Layout } from './components/Layout';
import { Landing } from './pages/Landing';
import { SignIn } from './pages/SignIn';
import { SignUp } from './pages/SignUp';
import { Workspace } from './pages/Workspace';
import { SavedProjects } from './pages/SavedProjects';
import { ProjectDetail } from './pages/ProjectDetail';
import { Billing } from './pages/Billing';
import { Success } from './pages/Success';
import { Failure } from './pages/Failure';
import { ThemeProvider } from './context/ThemeContext';

const App: React.FC = () => {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
      
      // Every time auth changes to a user, ensure their profile document exists
      if (currentUser && currentUser.emailVerified) {
        createUserDocument(currentUser);
      }
    });
    return () => unsubscribe();
  }, []);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-black text-white"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div></div>;
  }

  const isVerified = user && user.emailVerified;

  return (
    <ThemeProvider>
      <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Layout>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/signin" element={isVerified ? <Navigate to="/workspace" /> : <SignIn />} />
            <Route path="/signup" element={isVerified ? <Navigate to="/workspace" /> : <SignUp />} />
            
            <Route 
              path="/workspace" 
              element={isVerified ? <Workspace /> : <Navigate to="/signin" />} 
            />
            
            <Route 
              path="/saved-projects" 
              element={isVerified ? <SavedProjects /> : <Navigate to="/signin" />} 
            />

            <Route 
              path="/saved-projects/:projectId" 
              element={isVerified ? <ProjectDetail /> : <Navigate to="/signin" />} 
            />

            <Route 
              path="/billing" 
              element={isVerified ? <Billing /> : <Navigate to="/signin" />} 
            />

            {/* Success page handles its own auth internally to be more resilient to redirects */}
            <Route 
              path="/success" 
              element={<Success />} 
            />
            
            <Route 
              path="/failure" 
              element={<Failure />} 
            />

          </Routes>
        </Layout>
      </Router>
    </ThemeProvider>
  );
};

export default App;