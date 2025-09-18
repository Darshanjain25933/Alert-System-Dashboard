import React from 'react';
import { Alert, UserAlertState, User } from '../../types';
import NotificationItem from './NotificationItem';
import { BellIcon } from '../icons/Icons';

interface NotificationListProps {
    notifications: {
        alert: Alert;
        state: UserAlertState;
    }[];
    currentUser: User;
    isHistoryView?: boolean;
}

const NotificationList: React.FC<NotificationListProps> = ({ notifications, currentUser, isHistoryView = false }) => {
    if (notifications.length === 0) {
        return (
            <div className="text-center py-12 px-6 bg-white dark:bg-slate-800 rounded-lg shadow-md">
                <BellIcon className="mx-auto h-12 w-12 text-slate-400" />
                <h3 className="mt-2 text-lg font-medium text-slate-900 dark:text-slate-100">
                    {isHistoryView ? 'No history yet' : 'All caught up!'}
                </h3>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    {isHistoryView ? 'You haven\'t read or snoozed any notifications.' : 'You have no new notifications.'}
                </p>
            </div>
        );
    }
    
    return (
        <div className="space-y-4">
            {notifications.map(notification => (
                <NotificationItem
                    key={`${notification.state.userId}-${notification.state.alertId}`}
                    notification={notification}
                    currentUser={currentUser}
                    isHistoryView={isHistoryView}
                />
            ))}
        </div>
    );
};

export default NotificationList;
