import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { auth } from '../firebase/config';
import { signOut } from 'firebase/auth';
import { Sun, Moon, Menu, X, CreditCard } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const user = auth.currentUser;
  const { theme, toggleTheme } = useTheme();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  const handleLogout = async () => {
    await signOut(auth);
    setIsMobileMenuOpen(false);
    navigate('/');
  };

  // Close mobile menu on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  const isAuthPage = location.pathname === '/signin' || location.pathname === '/signup';

  const NavLink = ({ to, label }: { to: string, label: string }) => (
    <Link 
      to={to} 
      className={`text-sm font-medium transition-colors ${location.pathname.startsWith(to) ? 'text-black dark:text-white' : 'text-neutral-500 hover:text-black dark:text-neutral-400 dark:hover:text-white'}`}
    >
      {label}
    </Link>
  );

  return (
    <div className="min-h-screen flex flex-col bg-white text-black dark:bg-black dark:text-white font-sans transition-colors duration-300">
      {!isAuthPage && (
        <nav className="fixed w-full z-50 bg-white/90 dark:bg-black/90 backdrop-blur-sm border-b border-neutral-100 dark:border-neutral-800 transition-colors duration-300 h-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full">
            <div className="flex justify-between items-center h-full">
              <Link to="/" className="flex items-center gap-2 group z-50 relative">
                 <div className="w-8 h-8 bg-black dark:bg-white rounded-none flex items-center justify-center transition-colors">
                    <span className="text-white dark:text-black font-bold text-lg">R</span>
                 </div>
                 <span className="font-bold tracking-tight text-xl group-hover:opacity-80 transition-opacity">RenovateAI</span>
              </Link>
              
              {/* Desktop Nav */}
              <div className="hidden md:flex items-center gap-6">
                <button 
                  onClick={toggleTheme} 
                  className="p-2 rounded-full hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                  aria-label="Toggle Dark Mode"
                >
                  {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
                </button>

                {user ? (
                  <>
                     <NavLink to="/workspace" label="Workspace" />
                     <NavLink to="/saved-projects" label="Saved Projects" />
                     <NavLink to="/billing" label="Billing" />
                     <button onClick={handleLogout} className="text-sm font-medium text-neutral-500 hover:text-black dark:text-neutral-400 dark:hover:text-white transition-colors">Sign Out</button>
                  </>
                ) : (
                  <>
                    <Link to="/signin" className="text-sm font-medium hover:text-neutral-600 dark:hover:text-neutral-300 transition-colors">Sign In</Link>
                    <Link to="/signup" className="bg-black dark:bg-white text-white dark:text-black px-4 py-2 text-sm font-medium hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors">Get Started</Link>
                  </>
                )}
              </div>

              {/* Mobile Menu Button */}
              <div className="flex items-center gap-4 md:hidden">
                 <button 
                  onClick={toggleTheme} 
                  className="p-2 rounded-full hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                >
                  {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
                </button>
                <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-2 text-black dark:text-white">
                   {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                </button>
              </div>
            </div>
          </div>

          {/* Mobile Menu Overlay */}
          {isMobileMenuOpen && (
            <div className="absolute top-16 left-0 w-full bg-white dark:bg-black border-b border-neutral-100 dark:border-neutral-800 p-4 flex flex-col gap-4 shadow-xl md:hidden animate-in slide-in-from-top-2 duration-200 overflow-y-auto max-h-[calc(100vh-4rem)]">
                {user ? (
                  <>
                     <Link to="/workspace" className="p-3 hover:bg-neutral-50 dark:hover:bg-neutral-900 rounded-lg text-lg font-medium">Workspace</Link>
                     <Link to="/saved-projects" className="p-3 hover:bg-neutral-50 dark:hover:bg-neutral-900 rounded-lg text-lg font-medium">Saved Projects</Link>
                     <Link to="/billing" className="p-3 hover:bg-neutral-50 dark:hover:bg-neutral-900 rounded-lg text-lg font-medium flex items-center gap-2">
                       Billing <CreditCard size={18} />
                     </Link>
                     <button onClick={handleLogout} className="p-3 text-left hover:bg-neutral-50 dark:hover:bg-neutral-900 rounded-lg text-red-500 text-lg font-medium">Sign Out</button>
                  </>
                ) : (
                  <>
                    <Link to="/signin" className="p-3 hover:bg-neutral-50 dark:hover:bg-neutral-900 rounded-lg text-lg font-medium">Sign In</Link>
                    <Link to="/signup" className="p-3 bg-black dark:bg-white text-white dark:text-black rounded-lg text-center font-medium text-lg">Get Started</Link>
                  </>
                )}
            </div>
          )}
        </nav>
      )}

      {/* Main Content Padding Fix: Add pt-16 (header height) when header is visible */}
      <main className={`flex-grow ${!isAuthPage ? 'pt-16' : ''}`}>
        {children}
      </main>

      {!isAuthPage && (
        <footer className="bg-white dark:bg-black border-t border-neutral-100 dark:border-neutral-800 py-12 transition-colors duration-300">
          <div className="max-w-7xl mx-auto px-4 text-center">
            <p className="text-neutral-400 text-sm">© {new Date().getFullYear()} RenovateAI. All rights reserved.</p>
          </div>
        </footer>
      )}
    </div>
  );
};