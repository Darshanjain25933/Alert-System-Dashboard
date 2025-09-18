import React, { useState, useMemo } from 'react';
import { useAlertSystem } from '../../context/AlertContext';
import NotificationList from './NotificationList';
import { User, UserAlertStatus, VisibilityType, Alert, UserAlertState, Severity, AlertStatus } from '../../types';
import Card from '../common/Card';

const UserDashboard: React.FC = () => {
    const { users, alerts, userAlertStates } = useAlertSystem();
    const [currentUser, setCurrentUser] = useState<User>(users[0]);
    const [view, setView] = useState<'active' | 'history'>('active');
    const [searchTerm, setSearchTerm] = useState('');
    const [severityFilter, setSeverityFilter] = useState<Severity | 'all'>('all');

    const userNotifications = useMemo(() => {
        const now = new Date();
        return alerts
            .filter(alert => alert.status === AlertStatus.Active) // Only show active alerts to users
            .map(alert => {
                const isVisible =
                    alert.visibilityType === VisibilityType.Organization ||
                    (alert.visibilityType === VisibilityType.Team && alert.visibilityTargetIds.includes(currentUser.teamId)) ||
                    (alert.visibilityType === VisibilityType.User && alert.visibilityTargetIds.includes(currentUser.id));

                if (!isVisible) return null;

                const isExpired = alert.expiryTime && now > alert.expiryTime;
                if (isExpired) return null;

                const isActiveTime = now >= alert.startTime;
                if (!isActiveTime) return null;

                const state = userAlertStates.find(s => s.userId === currentUser.id && s.alertId === alert.id);
                return state ? { alert, state } : null;
            })
            .filter((n): n is { alert: Alert; state: UserAlertState } => n !== null)
            .sort((a, b) => b.alert.createdAt.getTime() - a.alert.createdAt.getTime());
    }, [alerts, userAlertStates, currentUser]);
    
    const activeNotifications = useMemo(() => {
        return userNotifications
            .filter(n => {
                const isUnread = n.state.status === UserAlertStatus.Unread;
                const isNotSnoozed = !n.state.snoozedUntil || new Date() > n.state.snoozedUntil;
                const matchesSearch = searchTerm === '' || n.alert.title.toLowerCase().includes(searchTerm.toLowerCase()) || n.alert.message.toLowerCase().includes(searchTerm.toLowerCase());
                const matchesFilter = severityFilter === 'all' || n.alert.severity === severityFilter;
                return isUnread && isNotSnoozed && matchesSearch && matchesFilter;
            })
            .sort((a, b) => {
                if (a.state.isPinned && !b.state.isPinned) return -1;
                if (!a.state.isPinned && b.state.isPinned) return 1;
                return b.alert.createdAt.getTime() - a.alert.createdAt.getTime();
            });
    }, [userNotifications, searchTerm, severityFilter]);

    const historyNotifications = useMemo(() => {
         return userNotifications.filter(n => n.state.status === UserAlertStatus.Read || (n.state.snoozedUntil && new Date() < n.state.snoozedUntil));
    }, [userNotifications]);


    return (
        <div className="space-y-6">
            <Card>
                <div className="p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center">
                     <div>
                        <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">User Notification Center</h2>
                        <p className="text-sm text-slate-500 dark:text-slate-400">Viewing alerts for:</p>
                    </div>
                    <div className="mt-2 sm:mt-0">
                        <label htmlFor="user-select" className="sr-only">Select user</label>
                        <select id="user-select" value={currentUser.id} onChange={e => setCurrentUser(users.find(u => u.id === e.target.value)!)} className="w-full sm:w-auto p-2 border rounded-md bg-white dark:bg-slate-700 border-slate-300 dark:border-slate-600 focus:ring-indigo-500 focus:border-indigo-500">
                            {users.map(user => <option key={user.id} value={user.id}>{user.name}</option>)}
                        </select>
                    </div>
                </div>
            </Card>
            
            <div>
                <div className="border-b border-slate-200 dark:border-slate-700">
                    <nav className="-mb-px flex space-x-8" aria-label="Tabs">
                         <button onClick={() => setView('active')} className={`${ view === 'active' ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400' : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:border-slate-600'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center`} >
                            Active Notifications
                             {activeNotifications.length > 0 && (
                                <span className="ml-2 bg-indigo-100 text-indigo-600 dark:bg-indigo-900 dark:text-indigo-300 rounded-full px-2.5 py-0.5 text-xs font-medium">
                                    {activeNotifications.length}
                                </span>
                            )}
                        </button>
                         <button onClick={() => setView('history')} className={`${ view === 'history' ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400' : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:border-slate-600'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`} >
                            History
                        </button>
                    </nav>
                </div>

                {view === 'active' && (
                    <div className="mt-4 p-4 bg-slate-50 dark:bg-slate-800 rounded-lg flex flex-col md:flex-row gap-4">
                        <div className="flex-grow">
                             <label htmlFor="search-notifications" className="sr-only">Search</label>
                             <input type="search" id="search-notifications" placeholder="Search alerts..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="w-full p-2 border rounded-md bg-white dark:bg-slate-700 border-slate-300 dark:border-slate-600 focus:ring-indigo-500 focus:border-indigo-500" />
                        </div>
                        <div className="flex-shrink-0">
                             <label htmlFor="filter-severity" className="sr-only">Filter by severity</label>
                             <select id="filter-severity" value={severityFilter} onChange={e => setSeverityFilter(e.target.value as Severity | 'all')} className="w-full md:w-auto p-2 border rounded-md bg-white dark:bg-slate-700 border-slate-300 dark:border-slate-600 focus:ring-indigo-500 focus:border-indigo-500 h-full">
                                <option value="all">All Severities</option>
                                {Object.values(Severity).map(s => <option key={s} value={s}>{s}</option>)}
                            </select>
                        </div>
                    </div>
                )}

                <div className="mt-6">
                    {view === 'active' ? (
                        <NotificationList currentUser={currentUser} notifications={activeNotifications} />
                    ) : (
                        <NotificationList currentUser={currentUser} notifications={historyNotifications} isHistoryView />
                    )}
                </div>
            </div>
        </div>
    );
};

export default UserDashboard;