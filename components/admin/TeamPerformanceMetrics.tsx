import React, { useMemo } from 'react';
import { useAlertSystem } from '../../context/AlertContext';
import Card from '../common/Card';
import { UserAlertStatus } from '../../types';

const TeamPerformanceMetrics: React.FC = () => {
    const { teams, users, alerts, userAlertStates } = useAlertSystem();

    const teamMetrics = useMemo(() => {
        return teams.map(team => {
            const teamUsers = users.filter(u => u.teamId === team.id);
            if (teamUsers.length === 0) {
                return { team, readRate: '0.0', avgReadTime: '0.00', totalAlerts: 0 };
            }
            const userIds = teamUsers.map(u => u.id);
            
            let totalAssignedInstances = 0;
            let totalReads = 0;
            let totalReadTime = 0;
            let readCountForAvg = 0;

            const teamAlertStates = userAlertStates.filter(state => userIds.includes(state.userId));

            teamAlertStates.forEach(state => {
                const alert = alerts.find(a => a.id === state.alertId);
                if (alert) {
                    totalAssignedInstances++;
                    if (state.status === UserAlertStatus.Read && state.readAt) {
                        totalReads++;
                        const readTime = state.readAt.getTime() - alert.createdAt.getTime();
                        if (readTime > 0) {
                            totalReadTime += readTime;
                            readCountForAvg++;
                        }
                    }
                }
            });

            const readRate = totalAssignedInstances > 0 ? (totalReads / totalAssignedInstances) * 100 : 0;
            const avgReadTimeMs = readCountForAvg > 0 ? totalReadTime / readCountForAvg : 0;
            const avgReadTimeHours = avgReadTimeMs / (1000 * 60 * 60);

            return {
                team,
                readRate: readRate.toFixed(1),
                avgReadTime: avgReadTimeHours.toFixed(2),
                totalAlerts: totalAssignedInstances,
            };
        });
    }, [teams, users, alerts, userAlertStates]);

    return (
        <Card>
            <div className="p-4 border-b dark:border-slate-700">
                <h3 className="text-lg font-semibold">Team Performance Metrics</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">Overview of team engagement with alerts.</p>
            </div>
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700">
                    <thead className="bg-slate-50 dark:bg-slate-800">
                        <tr>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">Team</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">Read Rate (%)</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">Avg. Read Time (hours)</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">Total Assigned Alerts</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-slate-900 divide-y divide-slate-200 dark:divide-slate-700">
                        {teamMetrics.map(metric => (
                            <tr key={metric.team.id}>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900 dark:text-slate-100">{metric.team.name}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">{metric.readRate}%</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">{metric.avgReadTime}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">{metric.totalAlerts}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </Card>
    );
};

export default TeamPerformanceMetrics;
