import React, { useState, useRef, useEffect } from 'react';
import { useAlertSystem } from '../../context/AlertContext';
import { Alert, UserAlertState, User, UserAlertStatus } from '../../types';
import Badge from '../common/Badge';
import Button from '../common/Button';
import { PinIcon, PinOffIcon, CheckCircleIcon, ClockIcon } from '../icons/Icons';

/**
 * Props for the NotificationItem component.
 */
interface NotificationItemProps {
    /** The notification object, containing the alert and its state for the user. */
    notification: {
        alert: Alert;
        state: UserAlertState;
    };
    /** The currently active user viewing the notification. */
    currentUser: User;
    /** Flag to indicate if the item is being displayed in the history view, which slightly alters its appearance. */
    isHistoryView?: boolean;
}

/**
 * A custom hook to handle clicks outside a specified element.
 * @param ref The React ref of the element to monitor.
 * @param handler The function to call when a click outside occurs.
 */
const useClickOutside = (ref: React.RefObject<any>, handler: () => void) => {
    useEffect(() => {
        const listener = (event: MouseEvent | TouchEvent) => {
            if (!ref.current || ref.current.contains(event.target as Node)) {
                return;
            }
            handler();
        };
        document.addEventListener('mousedown', listener);
        document.addEventListener('touchstart', listener);
        return () => {
            document.removeEventListener('mousedown', listener);
            document.removeEventListener('touchstart', listener);
        };
    }, [ref, handler]);
};

/**
 * Renders a single notification card for a user.
 * It displays the alert's content and provides actions like pinning,
 * marking as read, snoozing, and acknowledging. The layout is responsive.
 */
const NotificationItem: React.FC<NotificationItemProps> = ({ notification, currentUser, isHistoryView = false }) => {
    const { updateUserAlertState } = useAlertSystem();
    const { alert, state } = notification;
    const [isSnoozeOpen, setIsSnoozeOpen] = useState(false);
    const snoozeRef = useRef<HTMLDivElement>(null);
    useClickOutside(snoozeRef, () => setIsSnoozeOpen(false));

    const handleTogglePin = () => {
        updateUserAlertState(currentUser.id, alert.id, { isPinned: !state.isPinned });
    };

    const handleMarkAsRead = () => {
        updateUserAlertState(currentUser.id, alert.id, { status: UserAlertStatus.Read });
    };
    
    const handleAcknowledge = () => {
        updateUserAlertState(currentUser.id, alert.id, { acknowledged: true });
    };

    const handleSnooze = (hours: number) => {
        const snoozedUntil = new Date(Date.now() + hours * 60 * 60 * 1000);
        updateUserAlertState(currentUser.id, alert.id, { snoozedUntil });
        setIsSnoozeOpen(false);
    };

    const isSnoozed = state.snoozedUntil && new Date() < state.snoozedUntil;
    const needsAcknowledgement = alert.requiresAcknowledgement && !state.acknowledged;

    const snoozeOptions = [
        { label: 'Snooze for 1 hour', hours: 1 },
        { label: 'Snooze for 4 hours', hours: 4 },
        { label: 'Snooze until tomorrow', hours: 24 },
        { label: 'Snooze for a week', hours: 24 * 7 },
    ];

    return (
        <div className={`p-4 bg-white dark:bg-slate-800 rounded-lg shadow-md flex flex-col md:flex-row md:items-start gap-4 transition-all duration-300 ${isHistoryView ? 'opacity-70' : ''}`}>
            
            {/* Main Content */}
            <div className="flex-grow flex items-start gap-4">
                <div className="flex-shrink-0 pt-1"><Badge severity={alert.severity} /></div>
                <div className="flex-grow">
                    <div className="flex justify-between items-start">
                        <h4 className="font-bold text-slate-900 dark:text-slate-100 pr-2">{alert.title}</h4>
                        <span className="text-xs text-slate-500 dark:text-slate-400 shrink-0">{alert.createdAt.toLocaleDateString()}</span>
                    </div>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{alert.message}</p>
                    {isSnoozed && (
                        <p className="mt-2 text-xs text-amber-600 dark:text-amber-400 flex items-center">
                            <ClockIcon className="w-4 h-4 mr-1" />
                            Snoozed until {state.snoozedUntil!.toLocaleString()}
                        </p>
                    )}
                    {state.acknowledged && alert.requiresAcknowledgement && (
                        <p className="mt-2 text-xs text-green-600 dark:text-green-400 flex items-center">
                            <CheckCircleIcon className="w-4 h-4 mr-1" />
                            You acknowledged this alert.
                        </p>
                    )}
                    {needsAcknowledgement && (
                        <div className="mt-4">
                            <Button onClick={handleAcknowledge} size="sm">Acknowledge</Button>
                        </div>
                    )}
                </div>
            </div>

            {/* Action Buttons */}
            {!isHistoryView && (
                 <div className="flex-shrink-0 w-full md:w-auto relative">
                    <div className="flex flex-row justify-end items-center gap-2 pt-2 md:pt-0 border-t border-slate-200 dark:border-slate-700 md:border-none md:flex-col">
                        <button onClick={handleTogglePin} title={state.isPinned ? "Unpin" : "Pin"} className="p-1.5 rounded-full text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed" disabled={needsAcknowledgement}>
                            {state.isPinned ? <PinIcon className="w-5 h-5 text-indigo-500" /> : <PinOffIcon className="w-5 h-5" />}
                        </button>
                        <button onClick={handleMarkAsRead} title="Mark as read" className="p-1.5 rounded-full text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed" disabled={needsAcknowledgement}>
                            <CheckCircleIcon className="w-5 h-5" />
                        </button>
                        <div ref={snoozeRef} className="relative">
                            <button onClick={() => setIsSnoozeOpen(prev => !prev)} title="Snooze" className="p-1.5 rounded-full text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed" disabled={needsAcknowledgement}>
                                <ClockIcon className="w-5 h-5" />
                            </button>
                            {isSnoozeOpen && (
                                <div className="absolute right-0 bottom-full mb-2 md:bottom-auto md:mb-0 md:mt-2 w-48 bg-white dark:bg-slate-700 rounded-md shadow-lg z-10 border border-slate-200 dark:border-slate-600">
                                    <ul className="py-1">
                                        {snoozeOptions.map(option => (
                                            <li key={option.hours}>
                                                <button onClick={() => handleSnooze(option.hours)} className="w-full text-left px-4 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-600">
                                                    {option.label}
                                                </button>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default NotificationItem;
