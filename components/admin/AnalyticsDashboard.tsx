import React from 'react';
import EngagementHeatmap from './EngagementHeatmap';
import SnoozePatternsChart from './SnoozePatternsChart';
import TeamPerformanceMetrics from './TeamPerformanceMetrics';
import UserHistoryLog from './UserHistoryLog';

const AnalyticsDashboard: React.FC = () => {
    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Analytics & Insights</h2>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <EngagementHeatmap />
                <SnoozePatternsChart />
            </div>

            <TeamPerformanceMetrics />
            
            <UserHistoryLog />
        </div>
    );
};

export default AnalyticsDashboard;
