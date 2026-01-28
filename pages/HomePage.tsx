
import React from 'react';
import { useApp } from '../context/AppContext';
import { TRANSLATIONS } from '../constants';
import ManhwaCard from '../components/ManhwaCard';
import { ChevronRight, Play, Sparkles, TrendingUp, Clock, Crown } from 'lucide-react';
import { Link } from 'react-router-dom';

const HomePage: React.FC = () => {
  const { manhwaList, language, user } = useApp();
  const t = TRANSLATIONS[language];

  const heroManhwa = manhwaList[0] || null;
  const continueReading = user?.history?.[0] ? manhwaList.find(m => m.id === user.history[0].manhwaId) : null;
  const popular = [...manhwaList].sort((a, b) => b.viewCount - a.viewCount).slice(0, 12);
  const vipItems = manhwaList.filter(m => m.access === 'VIP').slice(0, 12);
  const latest = manhwaList.slice(0, 24);

  return (
    <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-12 sm:space-y-20 pb-28 md:pb-12">
      {/* Hero Section - Highly Responsive */}
      {heroManhwa && (
        <section className="relative rounded-[32px] sm:rounded-[48px] overflow-hidden aspect-[3/4] sm:aspect-[16/9] lg:aspect-[21/9] group">
          <div className="absolute inset-0 bg-brand-dark">
            <img 
              src={heroManhwa.coverImage} 
              alt="Featured" 
              className="w-full h-full object-cover opacity-60 sm:opacity-40 group-hover:scale-105 transition-transform duration-[15s] ease-out"
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-brand-dark via-brand-dark/50 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-brand-dark/80 via-transparent to-transparent hidden sm:block" />
          
          <div className="absolute inset-0 p-6 sm:p-12 lg:p-20 flex flex-col justify-end items-center sm:items-start text-center sm:text-left">
            <div className="max-w-2xl animate-in slide-in-from-bottom-10 sm:slide-in-from-left-10 duration-700">
              <div className="flex items-center justify-center sm:justify-start gap-2 mb-3 sm:mb-4">
                 <Sparkles className="text-amber-400 animate-pulse" size={18} />
                 <span className="text-amber-400 font-black uppercase tracking-[0.2em] text-[10px] sm:text-xs">Oylik Tavsiya</span>
              </div>
              <h1 className="text-3xl sm:text-5xl lg:text-7xl font-black text-white leading-tight tracking-tighter mb-4 sm:mb-6">{heroManhwa.title}</h1>
              <p className="text-zinc-300 text-xs sm:text-sm lg:text-lg font-medium line-clamp-3 mb-8 sm:mb-10 max-w-lg mx-auto sm:mx-0 opacity-80">
                {heroManhwa.description}
              </p>
              <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
                <Link to={`/m/${heroManhwa.id}`} className="w-full sm:w-auto bg-brand-primary text-white px-8 py-4 sm:px-10 sm:py-5 rounded-[20px] font-black text-base sm:text-lg flex items-center justify-center gap-3 hover:scale-105 transition-all shadow-xl shadow-brand-primary/30">
                  <Play size={20} fill="currentColor" /> {t.readNow}
                </Link>
                <button className="w-full sm:w-auto glass text-white px-8 py-4 sm:px-10 sm:py-5 rounded-[20px] font-black text-base sm:text-lg hover:bg-white/10 transition-all">
                  Keyinroq
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Continue Reading - Responsive card */}
      {continueReading && (
        <section className="animate-in fade-in duration-700">
          <div className="flex items-center gap-3 mb-6 sm:mb-8">
             <div className="w-1.5 h-6 sm:h-8 bg-brand-primary rounded-full" />
             <h2 className="text-2xl sm:text-3xl font-black tracking-tight">{t.continueReading}</h2>
          </div>
          <Link to={`/read/${continueReading.id}/${user?.history[0].chapterId}`} className="group relative block overflow-hidden rounded-[24px] sm:rounded-[32px] p-4 sm:p-6 glass neon-border hover:shadow-[0_0_30px_rgba(139,92,246,0.1)] transition-all">
            <div className="flex flex-row items-center gap-4 sm:gap-8">
              <div className="w-20 h-28 sm:w-28 sm:h-40 shrink-0 rounded-xl sm:rounded-2xl overflow-hidden shadow-2xl group-hover:rotate-2 transition-transform">
                <img src={continueReading.coverImage} className="w-full h-full object-cover" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-lg sm:text-2xl font-black group-hover:text-brand-primary transition-colors mb-1 sm:mb-2 truncate">{continueReading.title}</h3>
                <div className="flex items-center gap-2 sm:gap-4 mb-3 sm:mb-4">
                  <span className="text-[10px] sm:text-xs font-black uppercase tracking-widest text-zinc-500">Bob {user?.history[0].chapterId.replace('c', '')}</span>
                  <div className="w-1 h-1 bg-zinc-700 rounded-full" />
                  <span className="text-[10px] sm:text-xs font-black uppercase tracking-widest text-brand-accent">{user?.history[0].percentage}%</span>
                </div>
                <div className="w-full h-1.5 sm:h-2 bg-zinc-800 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-brand-primary to-brand-secondary rounded-full" style={{ width: `${user?.history[0].percentage}%` }} />
                </div>
              </div>
              <div className="hidden sm:flex p-5 bg-brand-primary text-white rounded-2xl shadow-xl group-hover:scale-110 transition-transform">
                <Play size={24} fill="currentColor" />
              </div>
            </div>
          </Link>
        </section>
      )}

      {/* Trending / Popular */}
      <section>
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
             <div className="w-1.5 h-6 sm:h-8 bg-brand-secondary rounded-full" />
             <h2 className="text-2xl sm:text-3xl font-black tracking-tight flex items-center gap-3">
                <TrendingUp className="text-brand-secondary" size={24} /> {t.popular}
             </h2>
          </div>
          <button className="text-[10px] font-black uppercase tracking-widest text-zinc-500 hover:text-brand-secondary transition-colors flex items-center gap-1 group">
            Barchasi <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
        <div className="responsive-grid">
          {popular.map(m => <ManhwaCard key={m.id} manhwa={m} />)}
        </div>
      </section>

      {/* Latest Updates */}
      <section>
        <div className="flex items-center gap-3 mb-8">
           <div className="w-1.5 h-6 sm:h-8 bg-brand-accent rounded-full" />
           <h2 className="text-2xl sm:text-3xl font-black tracking-tight flex items-center gap-3">
              <Clock className="text-brand-accent" size={24} /> {t.latest}
           </h2>
        </div>
        <div className="responsive-grid">
          {latest.map(m => <ManhwaCard key={m.id} manhwa={m} />)}
        </div>
      </section>

      {/* VIP Section */}
      {vipItems.length > 0 && (
        <section className="relative rounded-[32px] sm:rounded-[48px] p-6 sm:p-12 lg:p-16 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-amber-500/10 via-brand-dark to-brand-dark border border-amber-500/10" />
          
          <div className="relative z-10">
            <div className="flex items-center gap-4 mb-10">
               <div className="p-2 sm:p-3 bg-amber-500 text-white rounded-xl sm:rounded-2xl shadow-xl shadow-amber-500/20">
                  <Crown size={20} sm:size={24} fill="currentColor" />
               </div>
               <h2 className="text-2xl sm:text-3xl font-black text-amber-500 tracking-tight">{t.vipOnly}</h2>
            </div>
            <div className="responsive-grid">
              {vipItems.map(m => <ManhwaCard key={m.id} manhwa={m} />)}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default HomePage;
