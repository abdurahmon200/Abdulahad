
import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { TRANSLATIONS } from '../constants';
import { Star, Clock, List, Crown, Lock, ChevronRight } from 'lucide-react';

const DetailsPage: React.FC = () => {
  const { id } = useParams();
  const { manhwaList, language, user } = useApp();
  const t = TRANSLATIONS[language];
  const manhwa = manhwaList.find(m => m.id === id);

  if (!manhwa) return <div className="p-20 text-center text-2xl">Manhwa not found.</div>;

  const canRead = manhwa.access === 'Free' || user?.isVIP || user?.role === 'admin';

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row gap-8">
        {/* Cover */}
        <div className="w-full md:w-64 flex-shrink-0">
          <div className="sticky top-24">
            <img src={manhwa.coverImage} alt={manhwa.title} className="w-full aspect-[2/3] object-cover rounded-2xl shadow-2xl" />
            <div className="mt-6 space-y-3">
              <Link 
                to={canRead ? `/read/${manhwa.id}/${manhwa.chapters[0].id}` : '#'}
                className={`w-full flex items-center justify-center gap-2 py-4 rounded-xl font-bold text-white transition-all ${canRead ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-zinc-400 cursor-not-allowed'}`}
              >
                {!canRead && <Lock size={18} />}
                {t.readNow}
              </Link>
              {!user?.isVIP && manhwa.access === 'VIP' && (
                <Link to="/profile" className="w-full flex items-center justify-center gap-2 py-4 rounded-xl font-bold bg-amber-500 text-white hover:bg-amber-600 transition-all">
                  <Crown size={18} /> Get VIP Access
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Info */}
        <div className="flex-1">
          <div className="flex flex-wrap gap-2 mb-4">
            {manhwa.genre.map(g => (
              <span key={g} className="px-3 py-1 bg-zinc-100 dark:bg-zinc-800 rounded-full text-xs font-medium text-zinc-500">{g}</span>
            ))}
            <span className={`px-3 py-1 rounded-full text-xs font-bold ${manhwa.access === 'VIP' ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'}`}>
              {manhwa.access}
            </span>
          </div>
          
          <h1 className="text-4xl font-black mb-4">{manhwa.title}</h1>
          
          <div className="flex items-center gap-6 mb-8 text-sm text-zinc-500 font-medium">
            <div className="flex items-center gap-1">
              <Star size={18} className="text-yellow-400 fill-yellow-400" />
              <span className="text-zinc-900 dark:text-zinc-100 text-lg">{manhwa.rating}</span>
            </div>
            <div className="flex items-center gap-1">
              <Clock size={18} />
              {manhwa.status}
            </div>
            <div className="flex items-center gap-1">
              <List size={18} />
              {manhwa.chapters.length} Chapters
            </div>
          </div>

          <div className="mb-12">
            <h2 className="text-xl font-bold mb-3">Sujet</h2>
            <p className="text-zinc-500 leading-relaxed">{manhwa.description}</p>
          </div>

          {/* Chapters List */}
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold">{t.chapters}</h2>
              <span className="text-sm text-zinc-400">{manhwa.chapters.length} items</span>
            </div>
            <div className="grid grid-cols-1 gap-3">
              {manhwa.chapters.map((ch) => {
                const isLocked = !canRead;
                return (
                  <Link 
                    key={ch.id}
                    to={isLocked ? '#' : `/read/${manhwa.id}/${ch.id}`}
                    className={`group flex items-center justify-between p-4 rounded-xl border transition-all ${isLocked ? 'bg-zinc-50 dark:bg-zinc-900/50 border-zinc-200 dark:border-zinc-800 opacity-70 grayscale' : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 hover:border-indigo-500 hover:shadow-md'}`}
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-zinc-100 dark:bg-zinc-800 text-sm font-bold group-hover:bg-indigo-500 group-hover:text-white transition-colors">
                        {ch.number}
                      </div>
                      <div>
                        <div className="font-bold">{ch.title}</div>
                        <div className="text-xs text-zinc-400">{ch.uploadDate}</div>
                      </div>
                    </div>
                    {isLocked ? <Lock size={18} className="text-zinc-400" /> : <ChevronRight size={18} className="text-zinc-400 group-hover:text-indigo-500 group-hover:translate-x-1 transition-all" />}
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DetailsPage;
