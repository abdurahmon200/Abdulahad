
import React from 'react';
import { HashRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import DetailsPage from './pages/DetailsPage';
import ReaderPage from './pages/ReaderPage';
import LoginPage from './pages/LoginPage';
import AdminDashboard from './pages/AdminDashboard';
import ProfilePage from './pages/ProfilePage';
import { useEffect } from 'react';

// Scroll to top on route change
const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const App: React.FC = () => {
  return (
    <AppProvider>
      <Router>
        <ScrollToTop />
        <LayoutWrapper />
      </Router>
    </AppProvider>
  );
};

const LayoutWrapper: React.FC = () => {
  const location = useLocation();
  const isReader = location.pathname.startsWith('/read');
  const isAdmin = location.pathname.startsWith('/admin');

  return (
    <div className="min-h-screen flex flex-col bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100">
      {!isReader && !isAdmin && <Navbar />}
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/m/:id" element={<DetailsPage />} />
          <Route path="/read/:id/:chapterId" element={<ReaderPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/profile" element={<ProfilePage />} />
        </Routes>
      </main>
      {!isReader && !isAdmin && (
        <footer className="py-12 px-4 border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-zinc-800 rounded-lg flex items-center justify-center text-white font-bold">M</div>
              <span className="text-xl font-black">ManhwaHub</span>
            </div>
            <p className="text-zinc-500 text-sm">© 2024 ManhwaHub. Barcha huquqlar himoyalangan.</p>
            <div className="flex gap-6 text-sm font-bold text-zinc-400">
              <a href="#" className="hover:text-indigo-500">Privacy</a>
              <a href="#" className="hover:text-indigo-500">Terms</a>
              <a href="#" className="hover:text-indigo-500">Contact</a>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
};

export default App;
