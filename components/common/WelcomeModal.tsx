import React, { useState, useEffect } from 'react';
import Button from './Button';
import { UserGroupIcon, WrenchScrewdriverIcon } from '../icons/Icons';

interface WelcomeModalProps {
    onClose: () => void;
}

const WelcomeModal: React.FC<WelcomeModalProps> = ({ onClose }) => {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        // Delay visibility for a fade-in effect
        const timer = setTimeout(() => setIsVisible(true), 100);
        return () => clearTimeout(timer);
    }, []);

    const handleClose = () => {
        setIsVisible(false);
        // Allow fade-out animation before calling parent close
        setTimeout(onClose, 300);
    };

    return (
        <div 
            className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-opacity duration-300 ${isVisible ? 'opacity-100' : 'opacity-0'}`}
        >
            <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm"></div>
            <div 
                className={`relative w-full max-w-4xl bg-white dark:bg-slate-800 rounded-2xl shadow-2xl p-8 md:p-12 transform transition-all duration-300 ${isVisible ? 'scale-100 opacity-100' : 'scale-95 opacity-0'}`}
                role="dialog"
                aria-modal="true"
                aria-labelledby="welcome-title"
            >
                <div className="text-center">
                    <h1 id="welcome-title" className="text-3xl md:text-4xl font-bold text-indigo-600 dark:text-indigo-400">
                        Welcome to the Alerting & Notification Platform
                    </h1>
                    <p className="mt-4 text-lg text-slate-600 dark:text-slate-300">
                        A powerful, lightweight system for managing and receiving important alerts.
                    </p>
                </div>

                <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-8 text-left">
                    <div className="bg-slate-50 dark:bg-slate-900/50 p-6 rounded-lg">
                        <div className="flex items-center">
                             <UserGroupIcon className="w-8 h-8 text-indigo-500" />
                             <h2 className="ml-3 text-2xl font-semibold">User View</h2>
                        </div>
                        <p className="mt-3 text-slate-600 dark:text-slate-400">
                           Receive, read, snooze, and manage notifications assigned to you. Stay informed about critical updates relevant to your role.
                        </p>
                    </div>
                     <div className="bg-slate-50 dark:bg-slate-900/50 p-6 rounded-lg">
                        <div className="flex items-center">
                             <WrenchScrewdriverIcon className="w-8 h-8 text-indigo-500" />
                             <h2 className="ml-3 text-2xl font-semibold">Admin View</h2>
                        </div>
                        <p className="mt-3 text-slate-600 dark:text-slate-400">
                            Create, configure, and manage alerts for your entire organization. Target specific users or teams and analyze engagement.
                        </p>
                    </div>
                </div>

                <div className="mt-12 text-center">
                    <Button onClick={handleClose} size="lg" className="w-full sm:w-auto">
                        Get Started
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default WelcomeModal;
