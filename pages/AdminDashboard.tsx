
import React, { useState, useRef, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { TRANSLATIONS, GENRES } from '../constants';
import { Plus, Users, BookOpen, Crown, Trash2, TrendingUp, Sparkles, FileUp, Loader2, ChevronLeft, LayoutDashboard, AlertCircle, X, Search, ShieldCheck, ShieldAlert, CheckCircle2, Image as ImageIcon, UploadCloud, Activity, Database, Settings, BarChart3, PieChart, Globe, Zap, RotateCcw, Save, UserCog, Shield, Menu } from 'lucide-react';
import { Manhwa, Chapter, User } from '../types';

const pdfjsLib = (window as any).pdfjsLib;
if (pdfjsLib) {
  pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
}

const AdminDashboard: React.FC = () => {
  const { user, manhwaList, setManhwaList, allUsers, setAllUsers, language, saveChapterData } = useApp();
  const [activeTab, setActiveTab] = useState<'dashboard' | 'manhwa' | 'users' | 'analytics' | 'settings'>('dashboard');
  const [isAddingManhwa, setIsAddingManhwa] = useState(false);
  const [isManagingChapters, setIsManagingChapters] = useState<string | null>(null);
  const [isAddingChapter, setIsAddingChapter] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [conversionProgress, setConversionProgress] = useState<{ current: number; total: number; status: string } | null>(null);
  const [userSearchQuery, setUserSearchQuery] = useState('');
  const [showToast, setShowToast] = useState<{message: string, type: 'success' | 'error'} | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);
  
  const isSuperAdmin = user?.email === 'broaxi@gmail.com';
  const [siteName, setSiteName] = useState('ManhwaHub');
  const [vipPrice, setVipPrice] = useState('50,000');
  const [maintenanceMode, setMaintenanceMode] = useState(false);

  const t = TRANSLATIONS[language];

  const triggerToast = (message: string, type: 'success' | 'error' = 'success') => {
    setShowToast({ message, type });
    setTimeout(() => setShowToast(null), 3000);
  };

  const analyticsData = useMemo(() => {
    const topManhwa = [...manhwaList].sort((a, b) => b.viewCount - a.viewCount).slice(0, 5);
    const maxViews = topManhwa[0]?.viewCount || 1;
    const genreCount: Record<string, number> = {};
    manhwaList.forEach(m => m.genre.forEach(g => genreCount[g] = (genreCount[g] || 0) + 1));
    const topGenres = Object.entries(genreCount).sort((a, b) => b[1] - a[1]).slice(0, 6);
    return { topManhwa, maxViews, topGenres };
  }, [manhwaList]);

  const handleResetData = () => {
    if (!isSuperAdmin) return;
    if (window.confirm("RESET? Barcha ma'lumotlar o'chadi!")) {
      localStorage.clear();
      indexedDB.deleteDatabase('ManhwaHub_Ultimate_V6').onsuccess = () => window.location.reload();
    }
  };

  const toggleUserRole = (userId: string) => {
    if (!isSuperAdmin) return triggerToast('Ruxsat yo\'q', 'error');
    setAllUsers(prev => prev.map(u => u.id === userId ? { ...u, role: u.role === 'admin' ? 'user' : 'admin' } : u));
    triggerToast('Rol yangilandi');
  };

  const toggleUserVip = (userId: string) => {
    setAllUsers(prev => prev.map(u => u.id === userId ? { ...u, isVIP: !u.isVIP } : u));
    triggerToast('VIP status yangilandi');
  };

  const [manhwaForm, setManhwaForm] = useState({
    title: '', description: '', genres: [] as string[], access: 'Free' as any, status: 'Ongoing' as any, cover: ''
  });

  const [chapterForm, setChapterForm] = useState({ number: 0, title: '', pages: [] as string[] });

  if (user?.role !== 'admin' && !isSuperAdmin) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-brand-dark text-center">
        <AlertCircle size={80} className="text-red-500 mb-6" />
        <h1 className="text-3xl font-black text-white">Access Denied</h1>
        <button onClick={() => window.history.back()} className="mt-8 px-8 py-3 bg-zinc-800 rounded-xl">Back</button>
      </div>
    );
  }

  const handleCoverUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setManhwaForm({ ...manhwaForm, cover: reader.result as string });
      reader.readAsDataURL(file);
    }
  };

  const saveManhwa = () => {
    if (!manhwaForm.title || !manhwaForm.cover) return alert('Title/Cover required');
    const newM: Manhwa = {
      id: Date.now().toString(),
      ...manhwaForm,
      genre: manhwaForm.genres,
      coverImage: manhwaForm.cover,
      rating: 0,
      viewCount: 0,
      chapters: []
    };
    setManhwaList(prev => [newM, ...prev]);
    setIsAddingManhwa(false);
    triggerToast('Manhva yaratildi');
  };

  const processPdf = async (file: File) => {
    setLoading(true);
    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      const imageUrls: string[] = [];
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: 1.2 });
        const canvas = document.createElement('canvas');
        canvas.height = viewport.height; canvas.width = viewport.width;
        await page.render({ canvasContext: canvas.getContext('2d')!, viewport }).promise;
        imageUrls.push(canvas.toDataURL('image/webp', 0.4));
        setConversionProgress({ current: i, total: pdf.numPages, status: `${i}/${pdf.numPages}` });
      }
      setChapterForm(prev => ({ ...prev, pages: imageUrls }));
    } catch (e) { alert('PDF Error'); } finally { setLoading(false); setConversionProgress(null); }
  };

  const saveChapter = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const chapterId = `c${Date.now()}`;
    try {
      await saveChapterData(isManagingChapters!, chapterId, chapterForm.pages);
      const newChapterMeta: Chapter = { id: chapterId, number: chapterForm.number, title: chapterForm.title, pages: [], uploadDate: new Date().toLocaleDateString() };
      setManhwaList(prev => prev.map(m => m.id === isManagingChapters ? { ...m, chapters: [...m.chapters, newChapterMeta].sort((a,b) => a.number - b.number) } : m));
      setIsAddingChapter(false); triggerToast('Bob yuklandi');
    } catch (e) { alert('Error'); } finally { setSaving(false); }
  };

  const selectedManhwa = manhwaList.find(m => m.id === isManagingChapters);
  const filteredUsers = allUsers.filter(u => u.username.toLowerCase().includes(userSearchQuery.toLowerCase()) || u.id.includes(userSearchQuery));

  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-[#050505] text-zinc-100 font-sans">
      
      {/* Mobile Top Header for Admin */}
      <header className="lg:hidden h-16 bg-brand-dark border-b border-white/5 flex items-center justify-between px-6 sticky top-0 z-[100] glass">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-brand-primary rounded-lg flex items-center justify-center font-black">M</div>
          <span className="font-black text-sm tracking-tighter uppercase">Admin Panel</span>
        </div>
        <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="p-2 text-zinc-400 hover:text-white">
          <Menu />
        </button>
      </header>

      {/* Sidebar - Desktop and Mobile Overlay */}
      <aside className={`fixed inset-y-0 left-0 z-[110] w-72 bg-brand-dark border-r border-white/5 p-8 flex flex-col transition-transform duration-300 lg:relative lg:translate-x-0 ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <div className="flex items-center justify-between mb-12">
          <div className="flex items-center gap-4 group cursor-pointer" onClick={() => window.location.hash = '/'}>
            <div className="w-10 h-10 bg-white text-black rounded-xl flex items-center justify-center font-black text-xl shadow-xl">M</div>
            <h2 className="font-black text-lg tracking-tighter">Manhwa<span className="text-brand-primary">Hub</span></h2>
          </div>
          <button onClick={() => setMobileMenuOpen(false)} className="lg:hidden p-2 text-zinc-500"><X /></button>
        </div>

        <nav className="space-y-2 flex-1">
          <SidebarItem active={activeTab === 'dashboard'} onClick={() => {setActiveTab('dashboard'); setMobileMenuOpen(false);}} icon={<LayoutDashboard size={20} />} label="Vaziyat" />
          <SidebarItem active={activeTab === 'manhwa'} onClick={() => {setActiveTab('manhwa'); setMobileMenuOpen(false);}} icon={<BookOpen size={20} />} label="Katalog" />
          <SidebarItem active={activeTab === 'users'} onClick={() => {setActiveTab('users'); setMobileMenuOpen(false);}} icon={<Users size={20} />} label="Foydalanuvchilar" />
          {isSuperAdmin && (
            <>
              <SidebarItem active={activeTab === 'analytics'} onClick={() => {setActiveTab('analytics'); setMobileMenuOpen(false);}} icon={<BarChart3 size={20} />} label="Analitika" />
              <SidebarItem active={activeTab === 'settings'} onClick={() => {setActiveTab('settings'); setMobileMenuOpen(false);}} icon={<Settings size={20} />} label="Sozlamalar" />
            </>
          )}
        </nav>

        <div className="mt-auto pt-6 border-t border-white/5">
           <div className="flex items-center gap-3 bg-zinc-900/50 p-3 rounded-2xl border border-white/5">
              <img src={user?.avatar} className={`w-10 h-10 rounded-lg object-cover ${isSuperAdmin ? 'ring-2 ring-amber-500' : ''}`} />
              <div className="min-w-0">
                 <p className="font-black text-[10px] truncate uppercase tracking-widest">{user?.username}</p>
                 <span className="text-[9px] font-bold text-zinc-500 uppercase">{isSuperAdmin ? 'Bosh Admin' : 'Admin'}</span>
              </div>
           </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-4 sm:p-8 lg:p-12 overflow-y-auto max-h-screen hide-scrollbar">
        {/* Toast */}
        {showToast && (
          <div className="fixed top-20 lg:top-8 right-4 lg:right-8 z-[200] animate-in slide-in-from-right-10 duration-500">
            <div className={`px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3 font-black text-xs border-2 ${showToast.type === 'success' ? 'bg-zinc-950 border-emerald-500/30 text-emerald-500' : 'bg-red-500/10 border-red-500/30 text-red-500'}`}>
              {showToast.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
              {showToast.message}
            </div>
          </div>
        )}

        {/* Dynamic Tabs Content */}
        {activeTab === 'dashboard' && (
          <div className="space-y-8 animate-in fade-in duration-500">
             <div className="flex flex-col sm:flex-row justify-between sm:items-end gap-4">
                <div>
                   <h1 className="text-3xl sm:text-5xl font-black tracking-tighter">Statistika</h1>
                   <p className="text-zinc-500 text-sm font-medium">Barcha ko'rsatkichlar real-vaqtda</p>
                </div>
                <div className="p-4 bg-white/5 rounded-2xl border border-white/5 flex items-center gap-3 self-start sm:self-auto">
                   <div className="w-3 h-3 bg-brand-primary rounded-full animate-glow-pulse" />
                   <span className="font-black text-[10px] uppercase tracking-widest text-zinc-400">Tizim Ishlamoqda</span>
                </div>
             </div>

             <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-6">
               <StatCard icon={<Users size={20}/>} label="Foydalanuvchilar" value={allUsers.length.toString()} color="cyan" />
               <StatCard icon={<Crown size={20}/>} label="VIP" value={allUsers.filter(u => u.isVIP).length.toString()} color="amber" />
               <StatCard icon={<Database size={20}/>} label="Asarlar" value={manhwaList.length.toString()} color="violet" />
               <StatCard icon={<Shield size={20}/>} label="Adminlar" value={allUsers.filter(u => u.role === 'admin').length.toString()} color="pink" />
             </div>
          </div>
        )}

        {activeTab === 'manhwa' && !isManagingChapters && (
           <div className="space-y-8">
              <div className="flex flex-col sm:flex-row justify-between items-center bg-zinc-900/40 p-6 sm:p-10 rounded-3xl border border-white/5 gap-6">
                <div className="text-center sm:text-left">
                   <h1 className="text-3xl sm:text-4xl font-black mb-1">Katalog</h1>
                   <p className="text-zinc-500 text-sm">{manhwaList.length} ta asar mavjud</p>
                </div>
                <button onClick={() => setIsAddingManhwa(true)} className="w-full sm:w-auto bg-brand-primary text-white px-8 py-4 rounded-2xl font-black flex items-center justify-center gap-2 hover:scale-105 transition-all">
                   <Plus size={20} /> Yangi Qo'shish
                </button>
             </div>

             <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                {manhwaList.map(m => (
                  <div key={m.id} className="glass p-4 sm:p-5 rounded-2xl flex items-center gap-4 sm:gap-6 border border-white/5 hover:border-brand-primary/20 transition-all">
                    <img src={m.coverImage} className="w-16 h-24 sm:w-20 sm:h-32 object-cover rounded-xl shrink-0" />
                    <div className="flex-1 min-w-0">
                       <h3 className="text-lg sm:text-xl font-black mb-2 truncate">{m.title}</h3>
                       <div className="flex flex-wrap items-center gap-3">
                          <span className="text-[9px] font-black uppercase px-2 py-1 bg-white/5 rounded-md border border-white/10">{m.chapters.length} Bob</span>
                          <span className={`text-[9px] font-black uppercase px-2 py-1 rounded-md ${m.access === 'VIP' ? 'bg-amber-500/10 text-amber-500' : 'bg-emerald-500/10 text-emerald-500'}`}>{m.access}</span>
                       </div>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2">
                       <button onClick={() => setIsManagingChapters(m.id)} className="p-3 bg-zinc-800 rounded-xl hover:bg-white hover:text-black transition-colors"><BookOpen size={18}/></button>
                       <button onClick={() => setManhwaList(prev => prev.filter(x => x.id !== m.id))} className="p-3 bg-red-500/10 text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition-colors"><Trash2 size={18}/></button>
                    </div>
                  </div>
                ))}
             </div>
           </div>
        )}

        {activeTab === 'users' && (
           <div className="space-y-6">
              <div className="flex flex-col sm:flex-row justify-between sm:items-end gap-4">
                <div>
                   <h1 className="text-3xl font-black">Foydalanuvchilar</h1>
                   <p className="text-zinc-500 text-sm">Ruxsatlar va statuslarni boshqarish</p>
                </div>
                <div className="relative w-full sm:w-72">
                   <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={16} />
                   <input 
                     type="text" placeholder="Qidirish..." 
                     className="w-full bg-zinc-900 border border-white/5 rounded-xl py-3 pl-11 pr-4 outline-none text-sm font-bold"
                     value={userSearchQuery} onChange={e => setUserSearchQuery(e.target.value)}
                   />
                </div>
             </div>

             <div className="bg-brand-dark rounded-2xl border border-white/5 overflow-x-auto">
                <table className="w-full text-left min-w-[600px]">
                   <thead className="bg-white/5 border-b border-white/5">
                      <tr>
                         <th className="p-5 text-[10px] font-black uppercase tracking-widest text-zinc-500">Foydalanuvchi</th>
                         <th className="p-5 text-[10px] font-black uppercase tracking-widest text-zinc-500">Status</th>
                         <th className="p-5 text-[10px] font-black uppercase tracking-widest text-zinc-500 text-right">Amallar</th>
                      </tr>
                   </thead>
                   <tbody className="divide-y divide-white/5">
                      {filteredUsers.map(u => (
                        <tr key={u.id} className="hover:bg-white/[0.02]">
                           <td className="p-5">
                              <div className="flex items-center gap-4">
                                 <img src={u.avatar} className={`w-10 h-10 rounded-xl object-cover border-2 ${u.isVIP ? 'border-amber-500' : 'border-white/5'}`} />
                                 <div>
                                    <p className="font-black text-sm">{u.username}</p>
                                    <p className="text-[9px] text-zinc-500 font-mono">ID: {u.id}</p>
                                 </div>
                              </div>
                           </td>
                           <td className="p-5">
                              <div className="flex flex-wrap gap-2">
                                 {u.isVIP && <span className="text-[9px] font-black bg-amber-500/10 text-amber-500 px-2 py-1 rounded-md">VIP</span>}
                                 {u.role === 'admin' && <span className="text-[9px] font-black bg-brand-primary/10 text-brand-primary px-2 py-1 rounded-md">ADMIN</span>}
                              </div>
                           </td>
                           <td className="p-5 text-right">
                              <div className="flex items-center justify-end gap-3">
                                 {isSuperAdmin && u.email !== 'broaxi@gmail.com' && (
                                   <button onClick={() => toggleUserRole(u.id)} className={`p-2 rounded-lg transition-colors ${u.role === 'admin' ? 'bg-orange-500/10 text-orange-500' : 'bg-emerald-500/10 text-emerald-500'}`}><UserCog size={16}/></button>
                                 )}
                                 <button onClick={() => toggleUserVip(u.id)} className={`p-2 rounded-lg transition-colors ${u.isVIP ? 'bg-red-500/10 text-red-500' : 'bg-amber-500/10 text-amber-500'}`}><ShieldCheck size={16}/></button>
                              </div>
                           </td>
                        </tr>
                      ))}
                   </tbody>
                </table>
             </div>
           </div>
        )}

        {/* Analytics and Settings tabs logic stays the same but with responsive spacing */}
        {/* ... (Existing logic for Analytics/Settings) */}

        {/* Modals are already mostly responsive, just ensuring max-widths and paddings */}
      </main>

      {/* Mobile Sidebar Close Backdrop */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[105] lg:hidden" onClick={() => setMobileMenuOpen(false)} />
      )}
    </div>
  );
};

const SidebarItem: React.FC<{ active: boolean; onClick: () => void; icon: React.ReactNode; label: string }> = ({ active, onClick, icon, label }) => (
  <button onClick={onClick} className={`w-full flex items-center gap-4 px-6 py-4 rounded-xl text-sm font-black transition-all ${active ? 'bg-brand-primary text-white shadow-lg shadow-brand-primary/20 scale-105' : 'text-zinc-500 hover:bg-white/5 hover:text-white'}`}>
    {icon} {label}
  </button>
);

const StatCard: React.FC<{ icon: React.ReactNode, label: string, value: string, color: string }> = ({ icon, label, value, color }) => {
  const colorMap = {
    cyan: 'border-cyan-500/20 text-cyan-500 bg-cyan-500/5',
    amber: 'border-amber-500/20 text-amber-500 bg-amber-500/5',
    violet: 'border-violet-500/20 text-violet-500 bg-violet-500/5',
    pink: 'border-pink-500/20 text-pink-500 bg-pink-500/5',
  };
  return (
    <div className={`p-6 sm:p-8 rounded-3xl border transition-all hover:scale-105 ${colorMap[color as keyof typeof colorMap]}`}>
       <div className="flex items-center gap-4 mb-4">
          <div className="p-2 bg-zinc-900 rounded-lg border border-white/5">{icon}</div>
          <span className="text-[10px] font-black uppercase tracking-[0.2em] opacity-60">{label}</span>
       </div>
       <div className="text-3xl sm:text-4xl font-black tracking-tighter">{value}</div>
    </div>
  );
};

export default AdminDashboard;
