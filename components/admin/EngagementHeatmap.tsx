
import React, { useMemo } from 'react';
import { useAlertSystem } from '../../context/AlertContext';
import Card from '../common/Card';

const EngagementHeatmap: React.FC = () => {
    const { userAlertStates } = useAlertSystem();

    const heatmapData = useMemo(() => {
        const data: number[][] = Array(7).fill(0).map(() => Array(24).fill(0));
        let maxReads = 0;
        let peakDay = -1;
        let peakHour = -1;

        userAlertStates.forEach(state => {
            if (state.readAt) {
                const readDate = new Date(state.readAt);
                const day = readDate.getDay(); // 0 (Sun) - 6 (Sat)
                const hour = readDate.getHours(); // 0 - 23
                data[day][hour]++;
                if (data[day][hour] > maxReads) {
                    maxReads = data[day][hour];
                    peakDay = day;
                    peakHour = hour;
                }
            }
        });

        return { data, maxReads, peakDay, peakHour };
    }, [userAlertStates]);

    const getColor = (value: number, max: number) => {
        if (value === 0 || max === 0) {
            return 'bg-slate-200 dark:bg-slate-700';
        }
        const intensity = Math.min(Math.floor((value / max) * 4), 4);
        const colorClasses = [
            'bg-indigo-200 dark:bg-indigo-900',
            'bg-indigo-300 dark:bg-indigo-800',
            'bg-indigo-400 dark:bg-indigo-700',
            'bg-indigo-500 dark:bg-indigo-600',
            'bg-indigo-600 dark:bg-indigo-500',
        ];
        return colorClasses[intensity];
    };
    
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const fullDayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

    const formatHour = (hour: number) => {
        const ampm = hour >= 12 ? 'PM' : 'AM';
        const h = hour % 12 || 12; // convert 0 to 12
        return `${h} ${ampm}`;
    };

    const peakSummary = heatmapData.peakDay !== -1 && heatmapData.peakHour !== -1
      ? `Peak activity on ${fullDayNames[heatmapData.peakDay]} around ${formatHour(heatmapData.peakHour)}.`
      : 'No read activity recorded yet.';


    return (
        <Card>
            <div className="p-4 border-b dark:border-slate-700">
                <h3 className="text-lg font-semibold">User Engagement Heatmap</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">{peakSummary}</p>
            </div>
            <div className="p-4 overflow-x-auto">
                <div className="flex">
                    <div className="flex flex-col text-xs text-slate-500 dark:text-slate-400 pr-2 pt-6 shrink-0">
                        {days.map(day => <div key={day} className="h-6 flex items-center">{day}</div>)}
                    </div>
                    <div className="flex-grow">
                         <div className="flex text-xs text-slate-500 dark:text-slate-400 ml-px">
                            {Array.from({ length: 12 }, (_, i) => (
                                <div key={i} className="w-12 text-center">{i * 2}h</div>
                            ))}
                        </div>
                        {heatmapData.data.map((row, dayIndex) => (
                            <div key={dayIndex} className="flex">
                                {row.map((value, hourIndex) => (
                                    <div key={hourIndex} className="w-6 h-6 p-px">
                                         <div
                                            className={`w-full h-full rounded-sm ${getColor(value, heatmapData.maxReads)}`}
                                            title={`${value} reads on ${days[dayIndex]} at ${hourIndex}:00`}
                                        ></div>
                                    </div>
                                ))}
                            </div>
                        ))}
                    </div>
                </div>
                 <div className="flex items-center justify-end mt-4 text-xs text-slate-500 dark:text-slate-400 space-x-4">
                    <span>Less</span>
                    <div className="flex items-center space-x-1">
                        <div className="w-4 h-4 rounded-sm bg-slate-200 dark:bg-slate-700 border border-slate-300 dark:border-slate-600"></div>
                        <div className="w-4 h-4 rounded-sm bg-indigo-200 dark:bg-indigo-900"></div>
                        <div className="w-4 h-4 rounded-sm bg-indigo-400 dark:bg-indigo-700"></div>
                        <div className="w-4 h-4 rounded-sm bg-indigo-600 dark:bg-indigo-500"></div>
                    </div>
                    <span>More</span>
                </div>
            </div>
        </Card>
    );
};

export default EngagementHeatmap;
