import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { signInWithEmailAndPassword, sendEmailVerification, signOut } from 'firebase/auth';
import { auth } from '../firebase/config';
import { createUserDocument } from '../services/firebaseService';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { AlertCircle, Mail, RefreshCw, ArrowLeft } from 'lucide-react';

export const SignIn: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  
  // State for handling unverified user session
  const [unverifiedUser, setUnverifiedUser] = useState(auth.currentUser && !auth.currentUser.emailVerified ? auth.currentUser : null);

  // Watch for auth state changes locally to update UI if user becomes verified or signs out
  useEffect(() => {
    if (auth.currentUser && !auth.currentUser.emailVerified) {
      setUnverifiedUser(auth.currentUser);
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      
      // Restore 'users' collection document if it was deleted
      await createUserDocument(userCredential.user);

      if (!userCredential.user.emailVerified) {
        setUnverifiedUser(userCredential.user);
      } else {
        navigate('/workspace');
      }
    } catch (err: any) {
      setError(err.message || "Failed to sign in");
    } finally {
      setLoading(false);
    }
  };

  const handleResendVerification = async () => {
    if (!unverifiedUser) return;
    setLoading(true);
    try {
      await sendEmailVerification(unverifiedUser);
      setMessage("Verification email sent! Check your inbox.");
      setError('');
    } catch (err: any) {
      setError("Error sending email. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const handleReloadProfile = async () => {
    if (!unverifiedUser) return;
    setLoading(true);
    try {
      await unverifiedUser.reload();
      if (auth.currentUser?.emailVerified) {
        // Force a hard refresh of the state or navigation since App.tsx depends on the user object reference
        window.location.reload(); 
      } else {
        setError("Email still not verified. Please check your inbox.");
      }
    } catch (err) {
      setError("Failed to reload profile.");
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setUnverifiedUser(null);
    setEmail('');
    setPassword('');
    setError('');
    setMessage('');
  };

  // If user is logged in but not verified, show verification UI
  if (unverifiedUser) {
     return (
       <div className="min-h-screen flex items-center justify-center bg-white dark:bg-black px-4 transition-colors duration-300 relative">
         <Link to="/" className="absolute top-8 left-8 flex items-center text-sm font-medium text-neutral-500 hover:text-black dark:text-neutral-400 dark:hover:text-white transition-colors">
            <ArrowLeft size={16} className="mr-2" /> Back to Home
         </Link>

         <div className="w-full max-w-md text-center space-y-6 p-8 border border-neutral-100 dark:border-neutral-800 rounded-2xl shadow-sm bg-white dark:bg-neutral-900">
           <div className="w-16 h-16 bg-yellow-50 dark:bg-yellow-900/30 rounded-full flex items-center justify-center mx-auto text-yellow-600 dark:text-yellow-400">
             <AlertCircle size={32} />
           </div>
           <h2 className="text-2xl font-bold dark:text-white">Verify your email</h2>
           <p className="text-neutral-600 dark:text-neutral-400">
             You need to verify your email address <strong>{unverifiedUser.email}</strong> before accessing the workspace.
           </p>

           {message && <div className="p-3 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 text-sm rounded">{message}</div>}
           {error && <div className="p-3 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm rounded">{error}</div>}

           <div className="space-y-3 pt-4">
             <Button onClick={handleReloadProfile} isLoading={loading} className="w-full">
                I've Verified My Email <RefreshCw className="ml-2 w-4 h-4" />
             </Button>
             
             <Button variant="outline" onClick={handleResendVerification} disabled={loading} className="w-full">
                Resend Verification Email <Mail className="ml-2 w-4 h-4" />
             </Button>
             
             <button onClick={handleSignOut} className="text-sm text-neutral-500 hover:text-black dark:text-neutral-400 dark:hover:text-white underline mt-4">
               Sign Out
             </button>
           </div>
         </div>
       </div>
     );
  }

  // Standard Sign In Form
  return (
    <div className="min-h-screen flex items-center justify-center bg-white dark:bg-black px-4 transition-colors duration-300 relative">
      <Link to="/" className="absolute top-8 left-8 flex items-center text-sm font-medium text-neutral-500 hover:text-black dark:text-neutral-400 dark:hover:text-white transition-colors">
        <ArrowLeft size={16} className="mr-2" /> Back to Home
      </Link>

      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <h2 className="text-3xl font-bold tracking-tight dark:text-white">Welcome back</h2>
          <p className="mt-2 text-neutral-500 dark:text-neutral-400">Sign in to your account</p>
        </div>
        
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-4">
            <Input
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && <div className="text-red-500 text-sm text-center">{error}</div>}

          <Button type="submit" className="w-full" isLoading={loading}>
            Sign In
          </Button>

          <div className="text-center text-sm dark:text-neutral-400">
            <span className="text-neutral-500 dark:text-neutral-400">Don't have an account? </span>
            <Link to="/signup" className="font-medium text-black dark:text-white hover:underline">
              Sign up
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};