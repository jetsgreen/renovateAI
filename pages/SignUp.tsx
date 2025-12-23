import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { createUserWithEmailAndPassword, sendEmailVerification, signOut, updateProfile } from 'firebase/auth';
import { auth } from '../firebase/config';
import { createUserDocument } from '../services/firebaseService';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { Mail, ArrowRight, ArrowLeft } from 'lucide-react';

export const SignUp: React.FC = () => {
  const [email, setEmail] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [verificationSent, setVerificationSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      
      // Update profile with business name (Auth Profile)
      if (businessName) {
        await updateProfile(userCredential.user, {
          displayName: businessName
        });
      }

      // Create Firestore Document (Restores 'users' collection)
      await createUserDocument(userCredential.user, businessName);

      // Send verification email
      await sendEmailVerification(userCredential.user);
      // Sign out so they can't access workspace until they verify and sign in again
      await signOut(auth);
      setVerificationSent(true);
    } catch (err: any) {
      setError(err.message || "Failed to create account");
    } finally {
      setLoading(false);
    }
  };

  if (verificationSent) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white dark:bg-black px-4 transition-colors duration-300 relative">
        <Link to="/" className="absolute top-8 left-8 flex items-center text-sm font-medium text-neutral-500 hover:text-black dark:text-neutral-400 dark:hover:text-white transition-colors">
          <ArrowLeft size={16} className="mr-2" /> Back to Home
        </Link>
        <div className="w-full max-w-md text-center space-y-6 p-8 border border-neutral-100 dark:border-neutral-800 rounded-2xl shadow-sm bg-white dark:bg-neutral-900">
          <div className="w-16 h-16 bg-neutral-100 dark:bg-neutral-800 rounded-full flex items-center justify-center mx-auto">
            <Mail className="w-8 h-8 text-black dark:text-white" />
          </div>
          <h2 className="text-2xl font-bold dark:text-white">Check your inbox</h2>
          <p className="text-neutral-600 dark:text-neutral-400">
            We've sent a verification link to <span className="font-semibold text-black dark:text-white">{email}</span>. 
            Please verify your email address to access your workspace.
          </p>
          <div className="pt-4">
            <Link to="/signin">
              <Button className="w-full">
                Go to Sign In <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-white dark:bg-black px-4 transition-colors duration-300 relative">
      <Link to="/" className="absolute top-8 left-8 flex items-center text-sm font-medium text-neutral-500 hover:text-black dark:text-neutral-400 dark:hover:text-white transition-colors">
        <ArrowLeft size={16} className="mr-2" /> Back to Home
      </Link>
      
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <h2 className="text-3xl font-bold tracking-tight dark:text-white">Create an account</h2>
          <p className="mt-2 text-neutral-500 dark:text-neutral-400">Start remodeling your space today</p>
        </div>
        
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-4">
            <Input
              type="text"
              placeholder="Business Name"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              required
            />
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
             <Input
              type="password"
              placeholder="Confirm Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>

          {error && <div className="text-red-500 text-sm text-center">{error}</div>}

          <Button type="submit" className="w-full" isLoading={loading}>
            Sign Up
          </Button>

          <div className="text-center text-sm dark:text-neutral-400">
            <span className="text-neutral-500 dark:text-neutral-400">Already have an account? </span>
            <Link to="/signin" className="font-medium text-black dark:text-white hover:underline">
              Sign in
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};