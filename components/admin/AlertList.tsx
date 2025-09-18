import React, { useState, useMemo, useRef } from 'react';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import { useAlertSystem } from '../../context/AlertContext';
import { Alert, AlertStatus } from '../../types';
import AlertForm from './AlertForm';
import Modal from '../common/Modal';
import Button from '../common/Button';
import Badge from '../common/Badge';
import Card from '../common/Card';
import { PlusIcon, PencilIcon, ArchiveIcon, TrashIcon, DocumentArrowUpIcon, DocumentArrowDownIcon, DocumentTextIcon } from '../icons/Icons';

const AlertList: React.FC = () => {
    const { alerts, archiveAlert, deleteAlert, addMultipleAlerts } = useAlertSystem();
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [alertToEdit, setAlertToEdit] = useState<Alert | null>(null);
    const [filter, setFilter] = useState<AlertStatus | 'all'>(AlertStatus.Active);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleCreate = () => {
        setAlertToEdit(null);
        setIsFormOpen(true);
    };

    const handleEdit = (alert: Alert) => {
        setAlertToEdit(alert);
        setIsFormOpen(true);
    };

    const handleCloseForm = () => {
        setIsFormOpen(false);
        setAlertToEdit(null);
    };

    const handleExportCSV = () => {
        const headers = ['ID', 'Title', 'Message', 'Severity', 'Status', 'StartTime', 'ExpiryTime', 'DeliveryTypes', 'VisibilityType', 'VisibilityTargetIds'];
        const rows = alerts.map(alert => [
            alert.id,
            `"${alert.title.replace(/"/g, '""')}"`,
            `"${alert.message.replace(/"/g, '""')}"`,
            alert.severity,
            alert.status,
            alert.startTime.toISOString(),
            alert.expiryTime ? alert.expiryTime.toISOString() : 'N/A',
            alert.deliveryTypes.join(', '),
            alert.visibilityType,
            alert.visibilityTargetIds.join(', '),
        ]);

        const csvContent = "data:text/csv;charset=utf-8," + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement('a');
        link.setAttribute('href', encodedUri);
        link.setAttribute('download', 'alerts_export.csv');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleExportPDF = () => {
        const doc = new jsPDF();
        doc.text("Alerts Report", 14, 16);
        (doc as any).autoTable({
            head: [['Title', 'Severity', 'Status', 'Created At']],
            body: alerts.map(alert => [
                alert.title,
                alert.severity,
                alert.status,
                alert.createdAt.toLocaleDateString(),
            ]),
            startY: 20,
        });
        doc.save('alerts_report.pdf');
    };

    const handleImportClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileImport = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const content = e.target?.result;
                if (typeof content !== 'string') {
                    throw new Error("File content is not a string.");
                }
                const importedAlerts = JSON.parse(content);
                if (!Array.isArray(importedAlerts)) {
                    throw new Error("JSON is not an array.");
                }
                // Basic validation can be improved
                addMultipleAlerts(importedAlerts);
                alert('Alerts imported successfully!');
            } catch (error) {
                console.error("Failed to import alerts:", error);
                alert(`Error importing file: ${error instanceof Error ? error.message : 'Unknown error'}`);
            }
        };
        reader.readAsText(file);
        event.target.value = ''; // Reset file input
    };

    const filteredAlerts = useMemo(() => {
        const sorted = [...alerts].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
        if (filter === 'all') {
            return sorted;
        }
        return sorted.filter(a => a.status === filter);
    }, [alerts, filter]);
    
    const getStatusChip = (status: AlertStatus) => {
        const styles: Record<AlertStatus, string> = {
            [AlertStatus.Active]: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
            [AlertStatus.Draft]: 'bg-slate-100 text-slate-800 dark:bg-slate-700 dark:text-slate-300',
            [AlertStatus.Archived]: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
        };
        return <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${styles[status]}`}>{status}</span>;
    };

    return (
        <>
            <Card>
                <div className="p-4 border-b dark:border-slate-700">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
                        <div>
                            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Alert Management</h2>
                            <p className="text-sm text-slate-500 dark:text-slate-400">Create, import, export, and manage system-wide alerts.</p>
                        </div>
                        <Button onClick={handleCreate} className="mt-2 sm:mt-0">
                            <PlusIcon className="w-5 h-5 mr-2 -ml-1" />
                            Create Alert
                        </Button>
                    </div>
                     <div className="mt-4 flex flex-wrap gap-2">
                        <input type="file" accept=".json" ref={fileInputRef} onChange={handleFileImport} className="hidden" />
                        <Button onClick={handleImportClick} variant="secondary" size="sm">
                            <DocumentArrowUpIcon className="w-4 h-4 mr-2"/> Import JSON
                        </Button>
                        <Button onClick={handleExportCSV} variant="secondary" size="sm">
                             <DocumentArrowDownIcon className="w-4 h-4 mr-2"/> Export CSV
                        </Button>
                         <Button onClick={handleExportPDF} variant="secondary" size="sm">
                             <DocumentTextIcon className="w-4 h-4 mr-2"/> Export PDF
                        </Button>
                    </div>
                </div>

                <div className="p-4 bg-slate-50 dark:bg-slate-900/50 flex items-center space-x-4">
                    <span className="text-sm font-medium">Filter by status:</span>
                    <div className="flex space-x-2">
                        {([AlertStatus.Active, AlertStatus.Draft, AlertStatus.Archived, 'all'] as const).map(f => (
                            <button
                                key={f}
                                onClick={() => setFilter(f)}
                                className={`px-3 py-1 text-sm font-medium rounded-full capitalize ${
                                    filter === f
                                        ? 'bg-indigo-600 text-white'
                                        : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                                }`}
                            >
                                {f === 'all' ? f : f.toLowerCase()}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700">
                        <thead className="bg-slate-50 dark:bg-slate-800">
                            <tr>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">Title</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">Severity</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">Status</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">Created At</th>
                                <th scope="col" className="relative px-6 py-3">
                                    <span className="sr-only">Actions</span>
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-slate-900 divide-y divide-slate-200 dark:divide-slate-700">
                            {filteredAlerts.length > 0 ? filteredAlerts.map(alert => (
                                <tr key={alert.id}>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm font-medium text-slate-900 dark:text-slate-100">{alert.title}</div>
                                        <div className="text-sm text-slate-500 dark:text-slate-400 truncate max-w-xs">{alert.message}</div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <Badge severity={alert.severity} />
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        {getStatusChip(alert.status)}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">
                                        {alert.createdAt.toLocaleDateString()}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                        <div className="flex items-center justify-end space-x-2">
                                            <button onClick={() => handleEdit(alert)} className="p-2 text-indigo-600 hover:text-indigo-900 dark:text-indigo-400 dark:hover:text-indigo-200" title="Edit">
                                                <PencilIcon className="w-5 h-5" />
                                            </button>
                                            {alert.status !== AlertStatus.Archived && (
                                                <button onClick={() => archiveAlert(alert.id)} className="p-2 text-yellow-600 hover:text-yellow-900 dark:text-yellow-500 dark:hover:text-yellow-300" title="Archive">
                                                    <ArchiveIcon className="w-5 h-5" />
                                                </button>
                                            )}
                                            {alert.status !== AlertStatus.Active && (
                                                 <button onClick={() => deleteAlert(alert.id)} className="p-2 text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-200" title="Delete">
                                                    <TrashIcon className="w-5 h-5" />
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan={5} className="text-center py-12 px-6 text-slate-500 dark:text-slate-400">
                                        No alerts match the current filter.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>

            <Modal isOpen={isFormOpen} onClose={handleCloseForm} title={alertToEdit ? 'Edit Alert' : 'Create New Alert'}>
                <AlertForm alertToEdit={alertToEdit} onClose={handleCloseForm} />
            </Modal>
        </>
    );
};

export default AlertList;