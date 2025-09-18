import React, { useState, useEffect } from 'react';
import { AlertProvider } from './context/AlertContext';
import AdminDashboard from './components/admin/AdminDashboard';
import UserDashboard from './components/user/UserDashboard';
import { SunIcon, MoonIcon } from './components/icons/Icons';
import WelcomeModal from './components/common/WelcomeModal';

function App() {
    const [view, setView] = useState<'user' | 'admin'>('user');
    const [showWelcome, setShowWelcome] = useState(false);
    const [isDarkMode, setIsDarkMode] = useState(() => {
        if (typeof window !== 'undefined') {
            return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
        }
        return false;
    });

     useEffect(() => {
        const hasSeenWelcome = localStorage.getItem('hasSeenWelcome');
        if (!hasSeenWelcome) {
            setShowWelcome(true);
        }
    }, []);

    useEffect(() => {
        if (isDarkMode) {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
    }, [isDarkMode]);

    const toggleTheme = () => {
        setIsDarkMode(!isDarkMode);
    };

    const handleCloseWelcome = () => {
        localStorage.setItem('hasSeenWelcome', 'true');
        setShowWelcome(false);
    };


    return (
        <AlertProvider>
            <div className="min-h-screen bg-slate-100 dark:bg-slate-900 text-slate-900 dark:text-slate-100 transition-colors">
                {showWelcome && <WelcomeModal onClose={handleCloseWelcome} />}
                <header className="bg-white dark:bg-slate-800 shadow-md">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="flex flex-col sm:flex-row justify-between items-center py-4 sm:py-0 sm:h-16">
                            <h1 className="text-2xl font-bold text-indigo-600 dark:text-indigo-400 text-center sm:text-left">Alert System Dashboard</h1>
                            <div className="flex items-center space-x-4 mt-4 sm:mt-0">
                                <nav className="flex space-x-2 bg-slate-200 dark:bg-slate-700 p-1 rounded-md">
                                    <button
                                        onClick={() => setView('user')}
                                        className={`px-3 py-1 rounded-md text-sm font-medium ${view === 'user' ? 'bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-300' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-600'}`}
                                    >
                                        User View
                                    </button>
                                    <button
                                        onClick={() => setView('admin')}
                                        className={`px-3 py-1 rounded-md text-sm font-medium ${view === 'admin' ? 'bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-300' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-600'}`}
                                    >
                                        Admin View
                                    </button>
                                </nav>
                                <button onClick={toggleTheme} className="p-2 rounded-full text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700">
                                    {isDarkMode ? <SunIcon className="w-6 h-6" /> : <MoonIcon className="w-6 h-6" />}
                                </button>
                            </div>
                        </div>
                    </div>
                </header>
                <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    {view === 'user' ? <UserDashboard /> : <AdminDashboard />}
                </main>
            </div>
        </AlertProvider>
    );
}

export default App;