/**
 * Defines the severity levels for an alert.
 */
export enum Severity {
    Info = 'Info',
    Warning = 'Warning',
    Critical = 'Critical',
}

/**
 * Defines the possible delivery channels for an alert.
 */
export enum DeliveryType {
    Email = 'Email',
    SMS = 'SMS',
    Push = 'Push Notification',
    InApp = 'In-App',
}

/**
 * Represents the interaction status of a user with a specific alert.
 */
export enum UserAlertStatus {
    Unread = 'Unread',
    Read = 'Read',
}

/**
 * Defines the audience type for an alert's visibility.
 */
export enum VisibilityType {
    Organization = 'Organization',
    Team = 'Team',
    User = 'User',
}

/**
 * Represents the lifecycle status of an alert from an admin's perspective.
 */
export enum AlertStatus {
    Draft = 'Draft',
    Active = 'Active',
    Archived = 'Archived',
}

/**
 * Represents a user in the system.
 */
export interface User {
    id: string;
    name: string;
    teamId: string;
}

/**
 * Represents a team in the system.
 */
export interface Team {
    id: string;
    name: string;
}

/**
 * Represents an alert configured by an administrator.
 */
export interface Alert {
    id: string;
    title: string;
    message: string;
    severity: Severity;
    startTime: Date;
    expiryTime: Date | null;
    createdAt: Date;
    deliveryTypes: DeliveryType[];
    visibilityType: VisibilityType;
    visibilityTargetIds: string[];
    status: AlertStatus;
    requiresAcknowledgement: boolean;
}

/**
 * Represents the state of a specific alert for a specific user.
 * This tracks all user interactions with an alert.
 */
export interface UserAlertState {
    userId: string;
    alertId: string;
    status: UserAlertStatus;
    isPinned: boolean;
    snoozedUntil: Date | null;
    readAt: Date | null;
    snoozeCount: number;
    acknowledged: boolean;
}