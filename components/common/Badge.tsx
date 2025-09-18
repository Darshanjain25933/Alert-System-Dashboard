
import React from 'react';
import { Severity } from '../../types';

interface BadgeProps {
    severity: Severity;
}

const severityStyles: Record<Severity, string> = {
    [Severity.Info]: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
    [Severity.Warning]: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
    [Severity.Critical]: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
};

const Badge: React.FC<BadgeProps> = ({ severity }) => {
    return (
        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${severityStyles[severity]}`}>
            {severity}
        </span>
    );
};

export default Badge;
