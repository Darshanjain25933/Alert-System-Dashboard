import React, { useState, useMemo } from 'react';
import { useAlertSystem } from '../../context/AlertContext';
import Card from '../common/Card';
import { User, Alert, UserAlertState, UserAlertStatus } from '../../types';

const UserHistoryLog: React.FC = () => {
    const { users, alerts, userAlertStates } = useAlertSystem();
    const [selectedUserId, setSelectedUserId] = useState<string | null>(users[0]?.id || null);

    const userHistory = useMemo(() => {
        if (!selectedUserId) return [];

        const userStates = userAlertStates.filter(state => state.userId === selectedUserId);
        
        return userStates.map(state => {
            const alert = alerts.find(a => a.id === state.alertId);
            return { state, alert };
        }).filter((item): item is { state: UserAlertState; alert: Alert } => !!item.alert)
          .sort((a, b) => b.alert.createdAt.getTime() - a.alert.createdAt.getTime());

    }, [selectedUserId, alerts, userAlertStates]);

    const getStatusBadge = (status: UserAlertStatus, snoozedUntil: Date | null) => {
        if (snoozedUntil && new Date() < snoozedUntil) {
             return <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-300">Snoozed</span>
        }
        switch(status) {
            case UserAlertStatus.Read:
                return <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">Read</span>
            case UserAlertStatus.Unread:
            default:
                 return <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-slate-100 text-slate-800 dark:bg-slate-700 dark:text-slate-300">Unread</span>
        }
    }

    return (
        <Card>
            <div className="p-4 border-b dark:border-slate-700 flex flex-col sm:flex-row justify-between items-start sm:items-center">
                 <div>
                    <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">User Interaction History</h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Select a user to view their alert interaction log.</p>
                </div>
                <div className="mt-2 sm:mt-0">
                    <label htmlFor="user-history-select" className="sr-only">Select user</label>
                    <select
                        id="user-history-select"
                        value={selectedUserId || ''}
                        onChange={e => setSelectedUserId(e.target.value)}
                        className="w-full sm:w-auto p-2 border rounded-md bg-white dark:bg-slate-700 border-slate-300 dark:border-slate-600 focus:ring-indigo-500 focus:border-indigo-500"
                    >
                        <option value="" disabled>-- Select a User --</option>
                        {users.map(user => <option key={user.id} value={user.id}>{user.name}</option>)}
                    </select>
                </div>
            </div>
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700">
                    <thead className="bg-slate-50 dark:bg-slate-800">
                        <tr>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">Alert Title</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">Status</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">Read At</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">Snoozed Until</th>
                             <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">Snooze Count</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-slate-900 divide-y divide-slate-200 dark:divide-slate-700">
                        {selectedUserId && userHistory.length > 0 ? (
                            userHistory.map(({ alert, state }) => (
                                <tr key={`${alert.id}-${state.userId}`}>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm font-medium text-slate-900 dark:text-slate-100">{alert.title}</div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        {getStatusBadge(state.status, state.snoozedUntil)}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">
                                        {state.readAt ? state.readAt.toLocaleString() : 'N/A'}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">
                                        {state.snoozedUntil ? state.snoozedUntil.toLocaleString() : 'N/A'}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400 text-center">
                                        {state.snoozeCount}
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={5} className="px-6 py-12 text-center text-sm text-slate-500 dark:text-slate-400">
                                    {selectedUserId ? 'No alert history found for this user.' : 'Please select a user to see their history.'}
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </Card>
    );
};

export default UserHistoryLog;