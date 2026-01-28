
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Mail, Lock, User as UserIcon, AlertCircle, CheckCircle2 } from 'lucide-react';

const LoginPage: React.FC = () => {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const { setUser, allUsers, setAllUsers } = useApp();
  const navigate = useNavigate();

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!email || !password || (isRegister && !username)) {
      setError('Iltimos, barcha maydonlarni to\'ldiring');
      return;
    }

    if (isRegister) {
      // --- RO'YXATDAN O'TISH LOGIKASI ---
      const userExists = allUsers.find(u => u.email.toLowerCase() === email.toLowerCase());
      
      if (userExists) {
        setError('Ushbu email bilan allaqachon ro\'yxatdan o\'tilgan');
        return;
      }

      const newUser = {
        id: `user_${Date.now()}`,
        username: username,
        email: email,
        password: password, // Lokal DB uchun oddiy saqlash
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`,
        isVIP: false,
        role: 'user' as const,
        history: []
      };

      // Bazaga qo'shish
      setAllUsers(prev => [...prev, newUser]);
      setSuccess('Muvaffaqiyatli ro\'yxatdan o\'tdingiz! Endi kiring.');
      setIsRegister(false);
      setPassword('');
    } else {
      // --- KIRISH LOGIKASI ---
      // 1. Maxsus Bosh Admin (Super Admin) tekshiruvi
      const isSuperAdmin = email === 'broaxi@gmail.com' && password === 'broaxi2009';
      
      if (isSuperAdmin) {
        let rootAdmin = allUsers.find(u => u.email === 'broaxi@gmail.com');
        if (!rootAdmin) {
           rootAdmin = {
            id: 'admin_root',
            username: 'Bosh Admin',
            email: 'broaxi@gmail.com',
            password: 'broaxi2009',
            avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=root',
            isVIP: true,
            role: 'admin' as const,
            history: []
          };
          setAllUsers(prev => [...prev, rootAdmin!]);
        }
        setUser(rootAdmin!);
        navigate('/admin');
        return;
      }

      // 2. Oddiy foydalanuvchini yoki tayinlangan adminni bazadan qidirish
      const foundUser = allUsers.find(u => 
        u.email.toLowerCase() === email.toLowerCase() && u.password === password
      );

      if (foundUser) {
        setUser(foundUser);
        // Agar foydalanuvchi admin roliga ega bo'lsa, uni admin panelga yo'naltirish mumkin yoki home
        if (foundUser.role === 'admin') {
          navigate('/admin');
        } else {
          navigate('/');
        }
      } else {
        setError('Email yoki parol noto\'g\'ri');
      }
    }
  };

  return (
    <div className="min-h-[90vh] flex items-center justify-center p-6 bg-brand-dark/50">
      <div className="w-full max-w-md glass border border-white/5 rounded-[40px] p-10 shadow-2xl relative overflow-hidden animate-in fade-in zoom-in duration-500">
        {/* Background glow deco */}
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-brand-primary/20 blur-[80px]" />
        <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-brand-secondary/20 blur-[80px]" />

        <div className="text-center mb-12 relative z-10">
          <div className="w-20 h-20 bg-brand-primary rounded-[24px] mx-auto flex items-center justify-center mb-6 rotate-12 shadow-2xl shadow-brand-primary/40 group">
            <span className="text-white text-3xl font-black -rotate-12 group-hover:scale-110 transition-transform">M</span>
          </div>
          <h1 className="text-4xl font-black mb-3 tracking-tighter">
            {isRegister ? 'Roʻyxatdan oʻtish' : 'Xush kelibsiz'}
          </h1>
          <p className="text-zinc-500 font-medium text-sm">
            {isRegister ? 'Olamshumul manhvalar dunyosiga qo\'shiling' : 'Akkauntingizga kiring va mutolaani davom ettiring'}
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center gap-3 text-red-500 text-xs font-black uppercase tracking-widest animate-in slide-in-from-top-2">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        {success && (
          <div className="mb-6 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex items-center gap-3 text-emerald-500 text-xs font-black uppercase tracking-widest animate-in slide-in-from-top-2">
            <CheckCircle2 size={18} />
            {success}
          </div>
        )}

        <form onSubmit={handleAuth} className="space-y-5 relative z-10">
          {isRegister && (
            <div className="relative group">
              <UserIcon className="absolute left-5 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-brand-primary transition-colors w-5 h-5" />
              <input 
                type="text" 
                value={username}
                onChange={e => setUsername(e.target.value)}
                placeholder="Foydalanuvchi nomi" 
                className="w-full bg-zinc-900/50 border border-white/5 rounded-2xl py-5 pl-14 pr-6 outline-none focus:border-brand-primary focus:bg-zinc-900 transition-all font-bold" 
              />
            </div>
          )}
          
          <div className="relative group">
            <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-brand-primary transition-colors w-5 h-5" />
            <input 
              type="email" 
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="Email manzili" 
              className="w-full bg-zinc-900/50 border border-white/5 rounded-2xl py-5 pl-14 pr-6 outline-none focus:border-brand-primary focus:bg-zinc-900 transition-all font-bold" 
            />
          </div>

          <div className="relative group">
            <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-brand-primary transition-colors w-5 h-5" />
            <input 
              type="password" 
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Parol" 
              className="w-full bg-zinc-900/50 border border-white/5 rounded-2xl py-5 pl-14 pr-6 outline-none focus:border-brand-primary focus:bg-zinc-900 transition-all font-bold" 
            />
          </div>

          <button className="w-full bg-brand-primary hover:bg-brand-primary/90 text-white py-5 rounded-2xl font-black text-lg transition-all shadow-xl shadow-brand-primary/20 active:scale-95">
            {isRegister ? 'Ro\'yxatdan o\'tish' : 'Kirish'}
          </button>
        </form>

        <div className="mt-10 text-center relative z-10">
          <button 
            onClick={() => {
              setIsRegister(!isRegister);
              setError('');
              setSuccess('');
            }} 
            className="text-sm font-black text-zinc-500 hover:text-brand-primary transition-colors uppercase tracking-widest"
          >
            {isRegister ? 'Akkauntingiz bormi? Kirish' : "Hisobingiz yo'qmi? Ro'yxatdan o'ting"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
