
import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Search, Home, Library, User as UserIcon, Moon, Sun, Shield, Bell } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { TRANSLATIONS } from '../constants';

const Navbar: React.FC = () => {
  const { user, language, setLanguage, darkMode, setDarkMode } = useApp();
  const t = TRANSLATIONS[language];
  const location = useLocation();

  const navLinks = [
    { path: '/', icon: <Home size={22} />, label: t.home },
    { path: '/profile', icon: <Library size={22} />, label: 'Library' },
    { path: '/profile', icon: <UserIcon size={22} />, label: t.profile },
  ];

  return (
    <>
      {/* Desktop & Tablet Top Nav */}
      <nav className="sticky top-0 z-[60] glass border-b border-white/5 px-4 h-16 sm:h-20 hidden md:flex items-center">
        <div className="max-w-[1600px] mx-auto w-full flex items-center justify-between gap-6 sm:gap-12">
          <Link to="/" className="flex items-center gap-3 group shrink-0">
            <div className="w-8 h-8 sm:w-10 sm:h-10 bg-brand-primary rounded-xl flex items-center justify-center shadow-lg shadow-brand-primary/20 rotate-12 group-hover:rotate-0 transition-transform">
              <span className="text-white font-black text-lg sm:text-xl italic">M</span>
            </div>
            <span className="text-xl sm:text-2xl font-black tracking-tighter hidden lg:inline">Manhwa<span className="text-brand-primary">Hub</span></span>
          </Link>

          {/* Centered Search */}
          <div className="flex-1 max-w-xl mx-auto">
            <div className="relative group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 group-focus-within:text-brand-primary transition-colors" />
              <input 
                type="text" 
                placeholder={t.searchPlaceholder}
                className="w-full bg-zinc-900/50 border border-white/5 rounded-2xl py-2.5 sm:py-3 pl-12 pr-4 text-xs sm:text-sm focus:bg-zinc-900 focus:border-brand-primary transition-all outline-none"
              />
            </div>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-4 sm:gap-6 shrink-0">
            <button onClick={() => setLanguage(language === 'uz' ? 'en' : 'uz')} className="text-[10px] font-black uppercase tracking-widest text-zinc-500 hover:text-white transition-colors">
              {language}
            </button>
            <button onClick={() => setDarkMode(!darkMode)} className="text-zinc-500 hover:text-white transition-colors">
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            
            {user ? (
              <div className="flex items-center gap-4 pl-4 border-l border-white/10">
                <Link to="/profile" className="flex items-center gap-3">
                   <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-xl overflow-hidden p-0.5 ${user.isVIP ? 'bg-gradient-to-tr from-amber-400 to-rose-500' : 'bg-white/10'}`}>
                      <img src={user.avatar} className="w-full h-full object-cover rounded-[9px]" />
                   </div>
                </Link>
                {user.role === 'admin' && (
                  <Link to="/admin" className="p-2 sm:p-2.5 bg-amber-500/10 text-amber-500 rounded-xl hover:bg-amber-500 hover:text-white transition-all">
                    <Shield size={18} sm:size={20} />
                  </Link>
                )}
              </div>
            ) : (
              <Link to="/login" className="bg-brand-primary text-white px-6 sm:px-8 py-2.5 sm:py-3 rounded-2xl font-black text-xs sm:text-sm hover:scale-105 transition-all">
                {t.login}
              </Link>
            )}
          </div>
        </div>
      </nav>

      {/* Mobile Bottom Navigation - Improved Safe Area handling */}
      <nav className="fixed bottom-0 left-0 right-0 z-[60] md:hidden glass border-t border-white/5 px-8 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 flex items-center justify-between h-auto shadow-[0_-10px_30px_rgba(0,0,0,0.5)]">
        {navLinks.map((link) => (
          <Link 
            key={link.path} 
            to={link.path} 
            className={`flex flex-col items-center gap-1 transition-all ${location.pathname === link.path ? 'text-brand-primary' : 'text-zinc-500'}`}
          >
            <div className={`${location.pathname === link.path ? 'scale-110' : 'scale-100'} transition-transform`}>
              {link.icon}
            </div>
            <span className="text-[9px] font-black uppercase tracking-[0.15em]">{link.label}</span>
          </Link>
        ))}
        {user?.role === 'admin' && (
          <Link to="/admin" className={`flex flex-col items-center gap-1 ${location.pathname === '/admin' ? 'text-amber-500' : 'text-zinc-500'}`}>
            <Shield size={22} />
            <span className="text-[9px] font-black uppercase tracking-[0.15em]">Admin</span>
          </Link>
        )}
      </nav>
    </>
  );
};

export default Navbar;
