import React, { useMemo } from 'react';
import { useAlertSystem } from '../../context/AlertContext';
import Card from '../common/Card';
import { ClockIcon } from '../icons/Icons';

const SnoozePatternsChart: React.FC = () => {
    const { alerts, userAlertStates } = useAlertSystem();

    const snoozeData = useMemo(() => {
        const counts: Record<string, number> = {};
        
        userAlertStates.forEach(state => {
            if (state.snoozeCount > 0) {
                counts[state.alertId] = (counts[state.alertId] || 0) + state.snoozeCount;
            }
        });

        const sortedAlerts = Object.entries(counts)
            .map(([alertId, count]) => ({
                alertId,
                title: alerts.find(a => a.id === alertId)?.title || 'Unknown Alert',
                count
            }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 5); // Top 5 most snoozed

        const maxCount = sortedAlerts.length > 0 ? sortedAlerts[0].count : 0;
        
        return { sortedAlerts, maxCount };

    }, [alerts, userAlertStates]);

    return (
        <Card>
            <div className="p-4 border-b dark:border-slate-700">
                <h3 className="text-lg font-semibold flex items-center">
                    <ClockIcon className="w-5 h-5 mr-2 text-slate-500 dark:text-slate-400" />
                    Most Snoozed Alerts
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">Highlights alerts that users frequently snooze.</p>
            </div>
            <div className="p-4">
                {snoozeData.sortedAlerts.length > 0 ? (
                    <div className="space-y-4">
                        {snoozeData.sortedAlerts.map(item => (
                            <div key={item.alertId} className="group">
                                <div className="flex justify-between items-center text-sm">
                                    <p className="font-medium text-slate-800 dark:text-slate-200 truncate pr-2" title={item.title}>
                                        {item.title}
                                    </p>
                                    <p className="font-semibold text-slate-600 dark:text-slate-300">{item.count} snoozes</p>
                                </div>
                                <div className="mt-1 w-full bg-slate-200 rounded-full h-2.5 dark:bg-slate-700">
                                    <div
                                        className="bg-amber-500 h-2.5 rounded-full"
                                        style={{ width: `${snoozeData.maxCount > 0 ? (item.count / snoozeData.maxCount) * 100 : 0}%` }}
                                    ></div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-8">
                        <ClockIcon className="mx-auto h-10 w-10 text-slate-400" />
                        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">No snooze data available yet.</p>
                    </div>
                )}
            </div>
        </Card>
    );
};

export default SnoozePatternsChart;
