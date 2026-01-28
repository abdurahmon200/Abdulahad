
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { ChevronLeft, ChevronRight, Menu, Maximize, ZoomIn, ZoomOut, ArrowUp, Loader2, AlertCircle } from 'lucide-react';

const ReaderPage: React.FC = () => {
  const { id, chapterId } = useParams();
  const navigate = useNavigate();
  const { manhwaList, getChapterData, updateHistory } = useApp();
  const [zoom, setZoom] = useState(100);
  const [showControls, setShowControls] = useState(true);
  const [pages, setPages] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const manhwa = manhwaList.find(m => m.id === id);
  const currentChapterIndex = manhwa?.chapters.findIndex(c => c.id === chapterId) ?? -1;
  const chapter = manhwa?.chapters[currentChapterIndex];

  useEffect(() => {
    const loadContent = async () => {
      if (id && chapterId) {
        setLoading(true);
        setError(false);
        try {
          // 1. Birinchi og'ir store dan qidiramiz
          const dbData = await getChapterData(id, chapterId);
          
          if (dbData && dbData.length > 0) {
            setPages(dbData);
          } else if (chapter && chapter.pages && chapter.pages.length > 0) {
            // 2. Zaxira: Metadata ichidan qidiramiz (Initial data uchun)
            setPages(chapter.pages);
          } else {
            // 3. Topilmasa xatolik
            setPages([]);
            setError(true);
          }
        } catch (e) {
          setError(true);
        } finally {
          setLoading(false);
        }
      }
    };
    loadContent();
  }, [id, chapterId, getChapterData, chapter]);

  useEffect(() => {
    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = document.documentElement;
      const progress = Math.round((scrollTop / (scrollHeight - clientHeight)) * 100);
      if (id && chapterId && !isNaN(progress)) updateHistory(id, chapterId, progress);
      if (scrollTop > 100) setShowControls(false);
      else setShowControls(true);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [id, chapterId, updateHistory]);

  if (!manhwa || !chapter) return (
    <div className="min-h-screen flex flex-col items-center justify-center p-10 bg-black text-white">
      <AlertCircle size={48} className="text-red-500 mb-4" />
      <h1 className="text-xl font-black">Manhva yoki bob topilmadi</h1>
      <Link to="/" className="mt-6 text-indigo-400 font-bold border-b border-indigo-400">Asosiyga qaytish</Link>
    </div>
  );

  const nextChapter = manhwa.chapters[currentChapterIndex + 1];
  const prevChapter = manhwa.chapters[currentChapterIndex - 1];

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
    else document.exitFullscreen().catch(() => {});
  };

  return (
    <div className="min-h-screen bg-black select-none overflow-x-hidden">
      {/* Top Floating Controls */}
      <div className={`fixed top-0 left-0 right-0 z-50 transition-transform duration-500 ${showControls ? 'translate-y-0' : '-translate-y-full'}`}>
        <div className="bg-zinc-900/95 backdrop-blur-md border-b border-zinc-800 px-4 h-16 flex items-center justify-between text-white shadow-2xl">
          <div className="flex items-center gap-4 overflow-hidden">
            <Link to={`/m/${manhwa.id}`} className="p-2 hover:bg-zinc-800 rounded-xl transition-colors flex-shrink-0"><ChevronLeft /></Link>
            <div className="truncate">
              <h1 className="text-sm font-black truncate">{manhwa.title}</h1>
              <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-tighter">Bob {chapter.number} {chapter.title && ` - ${chapter.title}`}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <button onClick={() => setZoom(z => Math.max(50, z - 10))} className="p-2 hover:bg-zinc-800 rounded-xl hidden sm:block"><ZoomOut size={18}/></button>
            <button onClick={() => setZoom(z => Math.min(150, z + 10))} className="p-2 hover:bg-zinc-800 rounded-xl hidden sm:block"><ZoomIn size={18}/></button>
            <button onClick={toggleFullscreen} className="p-2 hover:bg-zinc-800 rounded-xl"><Maximize size={18}/></button>
          </div>
        </div>
      </div>

      {/* Reader Content */}
      <div className="flex flex-col items-center pt-16 pb-24 transition-all duration-300" style={{ width: `${zoom}%`, margin: '0 auto' }}>
        {loading ? (
          <div className="h-[80vh] flex flex-col items-center justify-center gap-4 text-zinc-500">
            <Loader2 className="animate-spin text-indigo-500" size={40} />
            <p className="font-black text-xs uppercase tracking-widest animate-pulse">Ma'lumotlar o'qilmoqda...</p>
          </div>
        ) : error || pages.length === 0 ? (
          <div className="h-[80vh] flex flex-col items-center justify-center gap-4 text-zinc-500 p-6 text-center">
            <AlertCircle size={40} className="text-zinc-700" />
            <p className="font-bold text-sm">Ushbu bob uchun sahifalar yuklanmagan yoki xotira xatosi.</p>
            <button onClick={() => window.location.reload()} className="mt-4 px-6 py-2 bg-zinc-800 rounded-xl text-white font-bold text-xs uppercase">Qayta yuklash</button>
          </div>
        ) : (
          pages.map((url, i) => (
            <img 
              key={`${chapter.id}-page-${i}`} 
              src={url} 
              alt={`Page ${i + 1}`} 
              className="w-full h-auto pointer-events-none bg-zinc-900 border-b border-zinc-950/20" 
              loading={i < 3 ? "eager" : "lazy"}
              onError={(e) => {
                (e.target as HTMLImageElement).src = 'https://via.placeholder.com/800x1200?text=Rasm+yuklanmadi';
              }}
            />
          ))
        )}

        {/* Navigation */}
        {!loading && pages.length > 0 && (
          <div className="mt-16 w-full max-w-xl px-4 grid grid-cols-2 gap-4">
            <button 
              disabled={!prevChapter} 
              onClick={() => navigate(`/read/${manhwa.id}/${prevChapter?.id}`)} 
              className="flex items-center justify-center gap-3 py-5 bg-zinc-900 text-white rounded-[24px] font-black border border-zinc-800 disabled:opacity-10 active:scale-95 transition-all"
            >
              <ChevronLeft size={20} /> Avvalgi
            </button>
            <button 
              disabled={!nextChapter} 
              onClick={() => navigate(`/read/${manhwa.id}/${nextChapter?.id}`)} 
              className="flex items-center justify-center gap-3 py-5 bg-indigo-600 text-white rounded-[24px] font-black shadow-xl shadow-indigo-600/30 disabled:opacity-10 active:scale-95 transition-all"
            >
              Keyingi <ChevronRight size={20} />
            </button>
          </div>
        )}
      </div>

      {/* Quick Access */}
      <div className="fixed bottom-8 right-8 flex flex-col gap-4">
        <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="w-14 h-14 bg-zinc-900/80 backdrop-blur-xl border border-zinc-800 rounded-full flex items-center justify-center text-white shadow-2xl hover:bg-zinc-800 transition-all opacity-0 sm:opacity-100">
          <ArrowUp size={24} />
        </button>
        <button onClick={() => setShowControls(!showControls)} className="w-14 h-14 bg-indigo-600 rounded-full flex items-center justify-center text-white shadow-2xl shadow-indigo-600/40 active:scale-90 transition-transform">
          <Menu size={24} />
        </button>
      </div>
    </div>
  );
};

export default ReaderPage;
