import React, { createContext, useContext, useState, ReactNode, useCallback } from 'react';
import { Alert, User, Team, UserAlertState, UserAlertStatus, VisibilityType, AlertStatus } from '../types';
import { USERS, TEAMS, ALERTS, USER_ALERT_STATES } from '../constants';

/**
 * Defines the shape of the Alert System's central state and actions.
 */
interface AlertSystemContextType {
    alerts: Alert[];
    users: User[];
    teams: Team[];
    userAlertStates: UserAlertState[];
    /** Creates a new alert and its corresponding user alert states. */
    addAlert: (alert: Omit<Alert, 'id' | 'createdAt'>) => void;
    /** Imports and creates multiple new alerts. */
    addMultipleAlerts: (alerts: Omit<Alert, 'id' | 'createdAt'>[]) => void;
    /** Updates an existing alert and regenerates its user alert states. */
    updateAlert: (alert: Alert) => void;
    /** Sets an alert's status to Archived. */
    archiveAlert: (alertId: string) => void;
    /** Permanently deletes an alert and all associated user states. */
    deleteAlert: (alertId: string) => void;
    /** Updates the interaction state of a specific alert for a given user. */
    updateUserAlertState: (userId: string, alertId: string, updates: Partial<Omit<UserAlertState, 'userId' | 'alertId'>>) => void;
}

const AlertSystemContext = createContext<AlertSystemContextType | undefined>(undefined);

/**
 * Provides the central state management for the entire alerting system.
 * It encapsulates all data (alerts, users, teams) and the logic for manipulating that data.
 */
export const AlertProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [alerts, setAlerts] = useState<Alert[]>(ALERTS);
    const [users] = useState<User[]>(USERS);
    const [teams] = useState<Team[]>(TEAMS);
    const [userAlertStates, setUserAlertStates] = useState<UserAlertState[]>(USER_ALERT_STATES);

    /**
     * Generates the initial `UserAlertState` for all users who should see a newly created or updated alert.
     * @param alert The alert for which to generate user states.
     * @returns An array of new UserAlertState objects.
     */
    const generateUserAlertStatesForNewAlert = (alert: Alert) => {
        let targetUsers: User[] = [];
        switch(alert.visibilityType) {
            case VisibilityType.Organization:
                targetUsers = users;
                break;
            case VisibilityType.Team:
                targetUsers = users.filter(u => alert.visibilityTargetIds.includes(u.teamId));
                break;
            case VisibilityType.User:
                targetUsers = users.filter(u => alert.visibilityTargetIds.includes(u.id));
                break;
        }

        return targetUsers.map(user => ({
            userId: user.id,
            alertId: alert.id,
            status: UserAlertStatus.Unread,
            isPinned: false,
            snoozedUntil: null,
            readAt: null,
            snoozeCount: 0,
            acknowledged: false,
        }));
    };
    
    const addAlert = useCallback((alertData: Omit<Alert, 'id' | 'createdAt'>) => {
        const newAlert: Alert = {
            ...alertData,
            id: `alert-${Date.now()}`,
            createdAt: new Date(),
        };
        setAlerts(prev => [...prev, newAlert]);

        const newStates = generateUserAlertStatesForNewAlert(newAlert);
        setUserAlertStates(prev => [...prev, ...newStates]);
    }, [users]);

    const addMultipleAlerts = useCallback((alertsData: Omit<Alert, 'id' | 'createdAt'>[]) => {
        const newAlerts: Alert[] = alertsData.map((alertData, index) => ({
            ...alertData,
            // Ensure dates are parsed correctly if they are strings
            startTime: new Date(alertData.startTime),
            expiryTime: alertData.expiryTime ? new Date(alertData.expiryTime) : null,
            id: `alert-${Date.now()}-${index}`,
            createdAt: new Date(),
        }));
        
        const allNewStates = newAlerts.flatMap(generateUserAlertStatesForNewAlert);

        setAlerts(prev => [...prev, ...newAlerts]);
        setUserAlertStates(prev => [...prev, ...allNewStates]);
    }, [users]);
    
    const updateAlert = useCallback((updatedAlert: Alert) => {
        setAlerts(prev => prev.map(a => a.id === updatedAlert.id ? updatedAlert : a));
        
        // Regenerate user alert states in case visibility changed or it was just published
        setUserAlertStates(prev => {
            const otherStates = prev.filter(s => s.alertId !== updatedAlert.id);
            const newStates = generateUserAlertStatesForNewAlert(updatedAlert);
            return [...otherStates, ...newStates];
        });

    }, [users]);

    const archiveAlert = useCallback((alertId: string) => {
        setAlerts(prev => prev.map(a => a.id === alertId ? { ...a, status: AlertStatus.Archived } : a));
    }, []);



    const deleteAlert = useCallback((alertId: string) => {
        setAlerts(prev => prev.filter(a => a.id !== alertId));
        setUserAlertStates(prev => prev.filter(s => s.alertId !== alertId));
    }, []);

    const updateUserAlertState = useCallback((userId: string, alertId: string, updates: Partial<Omit<UserAlertState, 'userId' | 'alertId'>>) => {
        const finalUpdates = { ...updates };
        if (updates.status === UserAlertStatus.Read && !finalUpdates.readAt) {
            finalUpdates.readAt = new Date();
        }

        if (updates.acknowledged === true) {
            // Acknowledging an alert also marks it as read
            finalUpdates.status = UserAlertStatus.Read;
            if (!finalUpdates.readAt) {
               finalUpdates.readAt = new Date();
            }
        }

        setUserAlertStates(prev =>
            prev.map(s => {
                if (s.userId === userId && s.alertId === alertId) {
                    const updatedState = { ...s, ...finalUpdates };
                    
                    if (updates.snoozedUntil && (!s.snoozedUntil || new Date(updates.snoozedUntil) > s.snoozedUntil)) {
                        updatedState.snoozeCount = (s.snoozeCount || 0) + 1;
                    }

                    return updatedState;
                }
                return s;
            })
        );
    }, []);


    const value = {
        alerts,
        users,
        teams,
        userAlertStates,
        addAlert,
        addMultipleAlerts,
        updateAlert,
        archiveAlert,
        deleteAlert,
        updateUserAlertState,
    };

    return (
        <AlertSystemContext.Provider value={value}>
            {children}
        </AlertSystemContext.Provider>
    );
};

/**
 * Custom hook to easily access the Alert System's state and actions from any component.
 * Must be used within a component wrapped by `AlertProvider`.
 * @returns The `AlertSystemContextType` object.
 */
export const useAlertSystem = () => {
    const context = useContext(AlertSystemContext);
    if (context === undefined) {
        throw new Error('useAlertSystem must be used within an AlertProvider');
    }
    return context;
};