import React, { useState, useEffect, useMemo } from 'react';
import { useAlertSystem } from '../../context/AlertContext';
import { Alert, Severity, DeliveryType, VisibilityType, AlertStatus, User } from '../../types';
import Button from '../common/Button';
import Modal from '../common/Modal';
import { EyeIcon } from '../icons/Icons';

// FIX: Define AlertFormProps interface
interface AlertFormProps {
    alertToEdit: Alert | null;
    onClose: () => void;
}

/**
 * A form component for creating or editing an alert.
 * It's displayed within a modal.
 * @param {object} props - The component props.
 * @param {Alert | null} [props.alertToEdit] - The alert object to edit. If null, the form is in 'create' mode.
 * @param {() => void} props.onClose - Function to close the form modal.
 */
const AlertForm: React.FC<AlertFormProps> = ({ alertToEdit, onClose }) => {
    const { addAlert, updateAlert, users, teams } = useAlertSystem();
    const [title, setTitle] = useState('');
    const [message, setMessage] = useState('');
    const [severity, setSeverity] = useState<Severity>(Severity.Info);
    const [deliveryTypes, setDeliveryTypes] = useState<DeliveryType[]>([]);
    const [visibilityType, setVisibilityType] = useState<VisibilityType>(VisibilityType.Organization);
    const [visibilityTargetIds, setVisibilityTargetIds] = useState<string[]>([]);
    const [startTime, setStartTime] = useState(new Date().toISOString().slice(0, 16));
    const [expiryTime, setExpiryTime] = useState('');
    const [requiresAcknowledgement, setRequiresAcknowledgement] = useState(false);
    const [isAudienceModalOpen, setIsAudienceModalOpen] = useState(false);

    useEffect(() => {
        if (alertToEdit) {
            setTitle(alertToEdit.title);
            setMessage(alertToEdit.message);
            setSeverity(alertToEdit.severity);
            setDeliveryTypes(alertToEdit.deliveryTypes);
            setVisibilityType(alertToEdit.visibilityType);
            setVisibilityTargetIds(alertToEdit.visibilityTargetIds);
            setStartTime(new Date(alertToEdit.startTime.getTime() - alertToEdit.startTime.getTimezoneOffset() * 60000).toISOString().slice(0, 16));
            setExpiryTime(alertToEdit.expiryTime ? new Date(alertToEdit.expiryTime.getTime() - alertToEdit.expiryTime.getTimezoneOffset() * 60000).toISOString().slice(0, 16) : '');
            setRequiresAcknowledgement(alertToEdit.requiresAcknowledgement);
        }
    }, [alertToEdit]);
    
    useEffect(() => {
        if (severity !== Severity.Critical) {
            setRequiresAcknowledgement(false);
        }
    }, [severity]);

    const handleDeliveryTypeChange = (type: DeliveryType) => {
        setDeliveryTypes(prev =>
            prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]
        );
    };

    const handleVisibilityTargetChange = (id: string) => {
        setVisibilityTargetIds(prev =>
            prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
        );
    };
    
    const handleSubmit = (status: AlertStatus) => {
        const alertData = {
            title,
            message,
            severity,
            deliveryTypes,
            visibilityType,
            visibilityTargetIds,
            startTime: new Date(startTime),
            expiryTime: expiryTime ? new Date(expiryTime) : null,
            status,
            requiresAcknowledgement,
        };

        if (alertToEdit) {
            updateAlert({ ...alertData, id: alertToEdit.id, createdAt: alertToEdit.createdAt });
        } else {
            addAlert(alertData);
        }
        onClose();
    };
    
    const previewAudience = useMemo((): User[] => {
        switch (visibilityType) {
            case VisibilityType.Organization:
                return users;
            case VisibilityType.Team:
                return users.filter(u => visibilityTargetIds.includes(u.teamId));
            case VisibilityType.User:
                return users.filter(u => visibilityTargetIds.includes(u.id));
            default:
                return [];
        }
    }, [visibilityType, visibilityTargetIds, users]);

    const renderVisibilityTargets = () => {
        switch (visibilityType) {
            case VisibilityType.Team:
                return (
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Teams</label>
                        <div className="mt-2 space-y-2">
                            {teams.map(team => (
                                <label key={team.id} className="flex items-center">
                                    <input type="checkbox" className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500" checked={visibilityTargetIds.includes(team.id)} onChange={() => handleVisibilityTargetChange(team.id)} />
                                    <span className="ml-2 text-sm text-slate-600 dark:text-slate-400">{team.name}</span>
                                </label>
                            ))}
                        </div>
                    </div>
                );
            case VisibilityType.User:
                return (
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Users</label>
                        <div className="mt-2 space-y-2 max-h-40 overflow-y-auto">
                            {users.map(user => (
                                <label key={user.id} className="flex items-center">
                                    <input type="checkbox" className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500" checked={visibilityTargetIds.includes(user.id)} onChange={() => handleVisibilityTargetChange(user.id)} />
                                    <span className="ml-2 text-sm text-slate-600 dark:text-slate-400">{user.name}</span>
                                </label>
                            ))}
                        </div>
                    </div>
                );
            case VisibilityType.Organization:
            default:
                return <p className="text-sm text-slate-500 dark:text-slate-400">This alert will be visible to everyone.</p>;
        }
    };

    return (
        <>
        <form onSubmit={(e) => { e.preventDefault(); handleSubmit(AlertStatus.Active); }} className="space-y-6">
            <div>
                <label htmlFor="title" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Title</label>
                <input type="text" id="title" value={title} onChange={e => setTitle(e.target.value)} required className="mt-1 block w-full rounded-md border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm" />
            </div>
            <div>
                <label htmlFor="message" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Message</label>
                <textarea id="message" value={message} onChange={e => setMessage(e.target.value)} required rows={3} className="mt-1 block w-full rounded-md border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"></textarea>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                    <label htmlFor="severity" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Severity</label>
                    <select id="severity" value={severity} onChange={e => setSeverity(e.target.value as Severity)} className="mt-1 block w-full rounded-md border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 py-2 pl-3 pr-10 text-base focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm">
                        {Object.values(Severity).map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Delivery Types</label>
                    <div className="mt-2 flex flex-wrap gap-2">
                        {Object.values(DeliveryType).map(type => (
                            <label key={type} className="flex items-center">
                                <input type="checkbox" checked={deliveryTypes.includes(type)} onChange={() => handleDeliveryTypeChange(type)} className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500" />
                                <span className="ml-2 text-sm text-slate-600 dark:text-slate-400">{type}</span>
                            </label>
                        ))}
                    </div>
                </div>
            </div>
            {severity === Severity.Critical && (
                <div className="flex items-center">
                    <input id="acknowledgement" type="checkbox" checked={requiresAcknowledgement} onChange={(e) => setRequiresAcknowledgement(e.target.checked)} className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500" />
                    <label htmlFor="acknowledgement" className="ml-2 block text-sm text-slate-800 dark:text-slate-200">Require user acknowledgment</label>
                </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                 <div>
                    <label htmlFor="startTime" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Start Time</label>
                    <input type="datetime-local" id="startTime" value={startTime} onChange={e => setStartTime(e.target.value)} required className="mt-1 block w-full rounded-md border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm" />
                </div>
                <div>
                    <label htmlFor="expiryTime" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Expiry Time (Optional)</label>
                    <input type="datetime-local" id="expiryTime" value={expiryTime} onChange={e => setExpiryTime(e.target.value)} className="mt-1 block w-full rounded-md border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm" />
                </div>
            </div>
            <div>
                <div className="flex justify-between items-center">
                    <label htmlFor="visibility" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Visibility</label>
                    <Button type="button" variant="secondary" size="sm" onClick={() => setIsAudienceModalOpen(true)}>
                        <EyeIcon className="w-4 h-4 mr-1" />
                        Preview Audience ({previewAudience.length})
                    </Button>
                </div>
                <select id="visibility" value={visibilityType} onChange={e => { setVisibilityType(e.target.value as VisibilityType); setVisibilityTargetIds([]); }} className="mt-1 block w-full rounded-md border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 py-2 pl-3 pr-10 text-base focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm">
                    {Object.values(VisibilityType).map(v => <option key={v} value={v}>{v}</option>)}
                </select>
            </div>
            {renderVisibilityTargets()}
            <div className="flex flex-col-reverse sm:flex-row justify-between items-center gap-4 pt-4">
                <Button type="button" variant="secondary" onClick={onClose} className="w-full sm:w-auto">Cancel</Button>
                <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
                    <Button type="button" variant="secondary" onClick={() => handleSubmit(AlertStatus.Draft)} className="w-full sm:w-auto">
                       {alertToEdit?.status === AlertStatus.Active ? 'Unpublish & Save as Draft' : 'Save as Draft'}
                    </Button>
                    <Button type="submit" className="w-full sm:w-auto">
                        {alertToEdit?.status === AlertStatus.Draft || !alertToEdit ? 'Publish Alert' : 'Update Published Alert'}
                    </Button>
                </div>
            </div>
        </form>
        <Modal isOpen={isAudienceModalOpen} onClose={() => setIsAudienceModalOpen(false)} title="Audience Preview">
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">This alert will be sent to the following {previewAudience.length} users:</p>
            <div className="max-h-60 overflow-y-auto bg-slate-100 dark:bg-slate-900 p-3 rounded-md">
                {previewAudience.length > 0 ? (
                    <ul className="space-y-1">
                        {previewAudience.map(user => (
                            <li key={user.id} className="text-sm text-slate-700 dark:text-slate-300">{user.name}</li>
                        ))}
                    </ul>
                ) : (
                    <p className="text-sm text-slate-500 dark:text-slate-400">No users match the selected criteria.</p>
                )}
            </div>
        </Modal>
        </>
    );
};

// FIX: Add default export for component
export default AlertForm;