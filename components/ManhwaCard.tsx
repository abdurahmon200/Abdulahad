
import React from 'react';
import { Link } from 'react-router-dom';
import { Star, Lock, Crown, Play } from 'lucide-react';
import { Manhwa } from '../types';

interface ManhwaCardProps {
  manhwa: Manhwa;
}

const ManhwaCard: React.FC<ManhwaCardProps> = ({ manhwa }) => {
  const isVip = manhwa.access === 'VIP';
  const isPaid = manhwa.access === 'Paid';

  return (
    <Link 
      to={`/m/${manhwa.id}`} 
      className="group relative block rounded-[24px] overflow-hidden bg-brand-surface transition-all duration-500 hover:-translate-y-3 hover:shadow-[0_20px_40px_-15px_rgba(139,92,246,0.3)]"
    >
      <div className="aspect-[2/3] relative overflow-hidden">
        {/* Shimmer Effect */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:animate-shimmer" />
        
        <img 
          src={manhwa.coverImage} 
          alt={manhwa.title} 
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 group-hover:rotate-1"
        />
        
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#09090b] via-[#09090b]/20 to-transparent opacity-80 group-hover:opacity-60 transition-opacity" />

        {/* Badges */}
        <div className="absolute top-4 left-4 z-20 flex flex-col gap-2">
          {isVip && (
            <span className="bg-amber-500 text-white text-[9px] font-black px-2 py-1 rounded-lg flex items-center gap-1 shadow-2xl uppercase tracking-widest animate-glow-pulse">
              <Crown size={10} fill="currentColor" /> VIP
            </span>
          )}
          {isPaid && (
            <span className="bg-brand-primary text-white text-[9px] font-black px-2 py-1 rounded-lg flex items-center gap-1 shadow-2xl uppercase tracking-widest">
              <Lock size={10} fill="currentColor" /> COIN
            </span>
          )}
          {!isVip && !isPaid && (
            <span className="bg-emerald-500 text-white text-[9px] font-black px-2 py-1 rounded-lg shadow-2xl uppercase tracking-widest">
              FREE
            </span>
          )}
        </div>

        {/* Rating */}
        <div className="absolute top-4 right-4 z-20">
          <div className="bg-black/60 backdrop-blur-md px-2 py-1 rounded-lg text-[10px] font-black text-white flex items-center gap-1 border border-white/10">
            <Star size={10} className="text-amber-400 fill-amber-400" />
            {manhwa.rating || 'N/A'}
          </div>
        </div>

        {/* Play Icon on Hover */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-500 bg-brand-primary/10">
          <div className="w-14 h-14 bg-white text-brand-primary rounded-full flex items-center justify-center shadow-2xl scale-50 group-hover:scale-100 transition-transform duration-500 border-4 border-brand-primary/20">
            <Play size={24} fill="currentColor" className="ml-1" />
          </div>
        </div>

        {/* Status Bottom Tag */}
        <div className="absolute bottom-4 left-4 z-20">
           <span className={`text-[8px] font-black px-2 py-1 rounded-md uppercase tracking-[0.2em] border shadow-xl ${manhwa.status === 'Completed' ? 'bg-rose-500/20 text-rose-400 border-rose-500/30' : 'bg-brand-accent/20 text-brand-accent border-brand-accent/30'}`}>
             {manhwa.status === 'Completed' ? 'Finished' : 'Updating'}
           </span>
        </div>
      </div>
      
      <div className="p-5 relative z-20">
        <h3 className="font-black text-sm truncate group-hover:text-brand-primary transition-colors tracking-tight mb-1">{manhwa.title}</h3>
        <p className="text-[10px] font-bold text-zinc-500 truncate uppercase tracking-widest">{manhwa.genre.join(' • ')}</p>
      </div>

      {/* Glow Effect on Hover */}
      <div className={`absolute inset-0 z-10 pointer-events-none transition-opacity duration-500 opacity-0 group-hover:opacity-100 border-2 rounded-[24px] ${isVip ? 'border-amber-500/50' : 'border-brand-primary/50'}`} />
    </Link>
  );
};

export default ManhwaCard;
