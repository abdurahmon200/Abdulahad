
import React from 'react';
import { useApp } from '../context/AppContext';
import { TRANSLATIONS } from '../constants';
// Added Trash2 to the imports from lucide-react
import { Crown, History, Play, Copy, Check, LogOut, Heart, Bookmark, ChevronRight, Zap, Trash2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

const ProfilePage: React.FC = () => {
  const { user, setUser, language, manhwaList } = useApp();
  const t = TRANSLATIONS[language];
  const navigate = useNavigate();
  const [copied, setCopied] = React.useState(false);

  if (!user) {
    navigate('/login');
    return null;
  }

  const handleCopyId = () => {
    navigator.clipboard.writeText(user.id);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleLogout = () => {
    setUser(null);
    navigate('/');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-12 md:py-20 animate-in fade-in duration-700 pb-32">
      {/* Premium Profile Header */}
      <div className="relative rounded-[60px] p-10 md:p-16 glass overflow-hidden mb-16 border-2 border-white/5">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-brand-primary/10 blur-[120px] -mr-64 -mt-64" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-brand-secondary/5 blur-[100px] -ml-48 -mb-48" />
        
        <div className="flex flex-col md:flex-row items-center gap-12 relative z-10">
          <div className={`relative shrink-0 group`}>
            <div className={`w-40 h-40 md:w-56 md:h-56 rounded-[56px] p-1.5 transition-all duration-500 group-hover:scale-105 ${user.isVIP ? 'bg-gradient-to-tr from-amber-400 via-rose-500 to-brand-primary vip-glow' : 'bg-white/10'}`}>
              <img src={user.avatar} alt={user.username} className="w-full h-full object-cover rounded-[52px] border-8 border-brand-dark" />
            </div>
            {user.isVIP && (
              <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 bg-brand-dark border-2 border-amber-500 px-6 py-2 rounded-full shadow-2xl flex items-center gap-2">
                <Crown size={16} className="text-amber-500" fill="currentColor" />
                <span className="text-[10px] font-black text-amber-500 uppercase tracking-widest italic">Legendary VIP</span>
              </div>
            )}
          </div>
          
          <div className="flex-1 text-center md:text-left">
            <div className="flex flex-col md:flex-row md:items-center gap-4 mb-4">
              <h1 className="text-5xl md:text-7xl font-black tracking-tighter leading-none">{user.username}</h1>
            </div>
            <p className="text-zinc-400 text-lg font-medium mb-10">{user.email}</p>
            
            <div className="flex flex-wrap justify-center md:justify-start gap-4">
              <div className="flex items-center gap-3 bg-zinc-900 border border-white/5 px-6 py-3 rounded-2xl">
                 <span className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-500">User ID</span>
                 <span className="font-mono font-bold text-brand-primary tracking-tighter">{user.id}</span>
                 <button onClick={handleCopyId} className="p-1.5 hover:bg-zinc-800 rounded-lg transition-colors">
                   {copied ? <Check size={18} className="text-emerald-500" /> : <Copy size={18} className="text-zinc-500" />}
                 </button>
              </div>
              <button className="flex items-center gap-3 bg-white/5 border border-white/10 px-6 py-3 rounded-2xl font-black text-sm hover:bg-white/10 transition-all">
                <Zap size={18} className="text-brand-accent" /> Hisobni To'ldirish
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-4">
             <button onClick={handleLogout} className="flex items-center gap-3 px-8 py-4 bg-red-500/10 text-red-500 border border-red-500/20 rounded-[28px] font-black text-sm hover:bg-red-500 hover:text-white transition-all active:scale-95 group">
               <LogOut size={20} className="group-hover:-translate-x-1 transition-transform" /> {t.logout}
             </button>
          </div>
        </div>
      </div>

      {/* User Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-20">
         <ProfileStat label="O'qilgan" value={user.history.length.toString()} icon={<History size={24}/>} color="violet" />
         <ProfileStat label="Sevimli" value="12" icon={<Heart size={24}/>} color="pink" />
         <ProfileStat label="Kutayotgan" value="4" icon={<Bookmark size={24}/>} color="cyan" />
         <ProfileStat label="VIP Kunlar" value={user.isVIP ? "∞" : "0"} icon={<Crown size={24}/>} color="amber" />
      </div>

      {/* Reading Timeline */}
      <div className="space-y-10">
        <div className="flex items-center justify-between px-4">
          <div className="flex items-center gap-4">
             <div className="p-3 bg-brand-primary text-white rounded-[20px] shadow-2xl shadow-brand-primary/20 animate-glow-pulse">
                <History size={24} />
             </div>
             <h2 className="text-4xl font-black tracking-tight">{t.myHistory}</h2>
          </div>
          <button className="text-xs font-black uppercase tracking-widest text-zinc-500 flex items-center gap-2 hover:text-brand-primary transition-colors">
            Tozalash <Trash2 size={16} />
          </button>
        </div>

        {user.history.length === 0 ? (
          <div className="py-32 text-center bg-zinc-900/30 rounded-[60px] border-4 border-dashed border-zinc-900">
            <div className="w-24 h-24 bg-zinc-800 rounded-full flex items-center justify-center mx-auto mb-8">
              <History size={48} className="text-zinc-600" />
            </div>
            <p className="text-2xl font-black text-zinc-500 tracking-tight">{t.noHistory}</p>
            <Link to="/" className="inline-block mt-8 text-brand-primary font-black uppercase tracking-[0.3em] text-xs border-b-2 border-brand-primary/30 pb-1">Hoziroq o'qishni boshlang</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {user.history.map((progress) => {
              const manhwa = manhwaList.find(m => m.id === progress.manhwaId);
              if (!manhwa) return null;
              
              return (
                <div key={progress.manhwaId} className="group glass rounded-[40px] p-6 flex gap-8 border border-white/5 transition-all hover:border-brand-primary/30 hover:shadow-[0_20px_40px_-15px_rgba(139,92,246,0.15)]">
                  <div className="w-28 h-40 shrink-0 rounded-[28px] overflow-hidden shadow-2xl group-hover:scale-105 transition-transform duration-500">
                    <img src={manhwa.coverImage} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col justify-center">
                    <h3 className="font-black text-2xl truncate group-hover:text-brand-primary transition-colors mb-2 leading-none">{manhwa.title}</h3>
                    <p className="text-[10px] font-black text-brand-accent uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                       Bob {progress.chapterId.replace('c', '')} <div className="w-1 h-1 bg-zinc-700 rounded-full"/> {progress.percentage}% Tugallandi
                    </p>
                    
                    <div className="w-full bg-zinc-900 h-2 rounded-full overflow-hidden mb-8">
                      <div className="bg-brand-primary h-full rounded-full group-hover:bg-brand-secondary transition-all" style={{ width: `${progress.percentage}%` }} />
                    </div>

                    <div className="flex items-center justify-between">
                       <Link to={`/read/${manhwa.id}/${progress.chapterId}`} className="inline-flex items-center gap-3 bg-brand-primary text-white px-8 py-3 rounded-2xl text-xs font-black shadow-xl shadow-brand-primary/20 active:scale-95 transition-all group-hover:px-10">
                         <Play size={14} fill="currentColor" /> {t.continue}
                       </Link>
                       <Link to={`/m/${manhwa.id}`} className="p-3 text-zinc-500 hover:text-white transition-colors">
                          <ChevronRight size={24}/>
                       </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

const ProfileStat: React.FC<{ label: string, value: string, icon: React.ReactNode, color: string }> = ({ label, value, icon, color }) => {
  const colors = {
    violet: 'text-violet-500 bg-violet-500/10 border-violet-500/20',
    pink: 'text-pink-500 bg-pink-500/10 border-pink-500/20',
    cyan: 'text-cyan-500 bg-cyan-500/10 border-cyan-500/20',
    amber: 'text-amber-500 bg-amber-500/10 border-amber-500/20',
  };
  
  return (
    <div className="glass p-8 rounded-[40px] border border-white/5 text-center transition-all hover:scale-105 group">
       <div className={`w-14 h-14 rounded-[20px] flex items-center justify-center mx-auto mb-6 border ${colors[color as keyof typeof colors]}`}>
          {icon}
       </div>
       <div className="text-4xl font-black mb-1 group-hover:scale-110 transition-transform">{value}</div>
       <div className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.3em]">{label}</div>
    </div>
  );
};

export default ProfilePage;
