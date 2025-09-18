import { User, Team, Alert, UserAlertState, Severity, DeliveryType, VisibilityType, UserAlertStatus, AlertStatus } from './types';

export const TEAMS: Team[] = [
    { id: 'team-1', name: 'Engineering' },
    { id: 'team-2', name: 'Support' },
    { id: 'team-3', name: 'Marketing' },
];

export const USERS: User[] = [
    { id: 'user-1', name: 'Alice', teamId: 'team-1' },
    { id: 'user-2', name: 'Bob', teamId: 'team-1' },
    { id: 'user-3', name: 'Charlie', teamId: 'team-2' },
    { id: 'user-4', name: 'Diana', teamId: 'team-3' },
];

const now = new Date();

export const ALERTS: Alert[] = [
    {
        id: 'alert-1',
        title: 'System Maintenance Scheduled',
        message: 'There will be a scheduled maintenance on Sunday at 2 AM UTC.',
        severity: Severity.Info,
        startTime: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
        expiryTime: new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000), // 5 days from now
        createdAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
        deliveryTypes: [DeliveryType.Email, DeliveryType.InApp],
        visibilityType: VisibilityType.Organization,
        visibilityTargetIds: [],
        status: AlertStatus.Active,
        requiresAcknowledgement: false,
    },
    {
        id: 'alert-2',
        title: 'High CPU Usage on Server A',
        message: 'Server A is experiencing high CPU usage. The engineering team is investigating.',
        severity: Severity.Warning,
        startTime: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
        expiryTime: null,
        createdAt: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000),
        deliveryTypes: [DeliveryType.Push, DeliveryType.InApp],
        visibilityType: VisibilityType.Team,
        visibilityTargetIds: ['team-1'],
        status: AlertStatus.Active,
        requiresAcknowledgement: false,
    },
    {
        id: 'alert-3',
        title: 'Critical Database Error',
        message: 'The main database is down. Immediate action required.',
        severity: Severity.Critical,
        startTime: new Date(now.getTime() - 1 * 60 * 60 * 1000), // 1 hour ago
        expiryTime: null,
        createdAt: new Date(now.getTime() - 1 * 60 * 60 * 1000),
        deliveryTypes: [DeliveryType.SMS, DeliveryType.Push, DeliveryType.InApp],
        visibilityType: VisibilityType.User,
        visibilityTargetIds: ['user-1', 'user-2'],
        status: AlertStatus.Active,
        requiresAcknowledgement: true,
    },
     {
        id: 'alert-4',
        title: 'Marketing Campaign Launch',
        message: 'The new marketing campaign will launch tomorrow at 9 AM.',
        severity: Severity.Info,
        startTime: new Date(now.getTime() + 1 * 24 * 60 * 60 * 1000), // tomorrow
        expiryTime: new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000),
        createdAt: new Date(now.getTime() - 3 * 60 * 60 * 1000),
        deliveryTypes: [DeliveryType.Email],
        visibilityType: VisibilityType.Team,
        visibilityTargetIds: ['team-3'],
        status: AlertStatus.Draft,
        requiresAcknowledgement: false,
    },
     {
        id: 'alert-5',
        title: 'Support Ticket SLA Breach',
        message: 'Ticket #12345 has breached the SLA. Please follow up immediately.',
        severity: Severity.Warning,
        startTime: new Date(now.getTime() - 30 * 60 * 1000), // 30 mins ago
        expiryTime: null,
        createdAt: new Date(now.getTime() - 30 * 60 * 1000),
        deliveryTypes: [DeliveryType.InApp],
        visibilityType: VisibilityType.Team,
        visibilityTargetIds: ['team-2'],
        status: AlertStatus.Active,
        requiresAcknowledgement: false,
    },
];

export const USER_ALERT_STATES: UserAlertState[] = [
    // Alice (user-1)
    { userId: 'user-1', alertId: 'alert-1', status: UserAlertStatus.Read, isPinned: false, snoozedUntil: null, readAt: new Date(now.getTime() - 25 * 60 * 60 * 1000), snoozeCount: 0, acknowledged: true },
    { userId: 'user-1', alertId: 'alert-2', status: UserAlertStatus.Unread, isPinned: true, snoozedUntil: null, readAt: null, snoozeCount: 0, acknowledged: false },
    { userId: 'user-1', alertId: 'alert-3', status: UserAlertStatus.Unread, isPinned: false, snoozedUntil: null, readAt: null, snoozeCount: 0, acknowledged: false },

    // Bob (user-2)
    { userId: 'user-2', alertId: 'alert-1', status: UserAlertStatus.Unread, isPinned: false, snoozedUntil: null, readAt: null, snoozeCount: 0, acknowledged: false },
    { userId: 'user-2', alertId: 'alert-2', status: UserAlertStatus.Unread, isPinned: false, snoozedUntil: null, readAt: null, snoozeCount: 0, acknowledged: false },
    { userId: 'user-2', alertId: 'alert-3', status: UserAlertStatus.Read, isPinned: false, snoozedUntil: null, readAt: new Date(now.getTime() - 2 * 60 * 60 * 1000), snoozeCount: 1, acknowledged: true },

    // Charlie (user-3)
    { userId: 'user-3', alertId: 'alert-1', status: UserAlertStatus.Unread, isPinned: false, snoozedUntil: null, readAt: null, snoozeCount: 0, acknowledged: false },
    { userId: 'user-3', alertId: 'alert-5', status: UserAlertStatus.Unread, isPinned: false, snoozedUntil: null, readAt: null, snoozeCount: 0, acknowledged: false },

    // Diana (user-4)
    { userId: 'user-4', alertId: 'alert-1', status: UserAlertStatus.Read, isPinned: false, snoozedUntil: null, readAt: new Date(now.getTime() - 12 * 60 * 60 * 1000), snoozeCount: 0, acknowledged: true },
    { userId: 'user-4', alertId: 'alert-4', status: UserAlertStatus.Read, isPinned: false, snoozedUntil: null, readAt: new Date(now.getTime() - 3 * 60 * 60 * 1000), snoozeCount: 0, acknowledged: false }, // Note: she sees a draft alert's state, but the alert won't be shown
];