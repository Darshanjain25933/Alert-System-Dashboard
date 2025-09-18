import React from 'react';
import AlertList from './AlertList';
import AnalyticsDashboard from './AnalyticsDashboard';

const AdminDashboard: React.FC = () => {
    return (
        <div className="space-y-8">
            <AlertList />
            <AnalyticsDashboard />
        </div>
    );
};

export default AdminDashboard;