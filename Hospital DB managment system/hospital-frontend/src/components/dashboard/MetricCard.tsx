import React from 'react';
import { LucideIcon } from 'lucide-react';
import { cn } from '../../lib/utils';

interface MetricCardProps {
    title: string;
    value: string | number;
    icon: LucideIcon;
    trend?: {
        value: number;
        isPositive: boolean;
    };
    subtitle?: string;
    color?: 'blue' | 'green' | 'orange' | 'red';
}

const colorClasses = {
    blue: {
        bg: 'bg-clinical-sky-100',
        icon: 'text-clinical-sky-600',
        trend: 'text-clinical-sky-600',
    },
    green: {
        bg: 'bg-status-success-bg',
        icon: 'text-status-success',
        trend: 'text-status-success',
    },
    orange: {
        bg: 'bg-status-warning-bg',
        icon: 'text-status-warning',
        trend: 'text-status-warning',
    },
    red: {
        bg: 'bg-status-error-bg',
        icon: 'text-status-error',
        trend: 'text-status-error',
    },
};

export const MetricCard: React.FC<MetricCardProps> = ({
    title,
    value,
    icon: Icon,
    trend,
    subtitle,
    color = 'blue',
}) => {
    const colors = colorClasses[color];

    return (
        <div className="bg-white rounded-lg border border-clinical-slate-200 p-6 hover:shadow-md transition-shadow duration-200">
            <div className="flex items-start justify-between">
                <div className="flex-1">
                    <p className="text-sm font-medium text-clinical-slate-600 mb-1">{title}</p>
                    <h3 className="text-3xl font-bold text-clinical-slate-900 mb-2">{value}</h3>

                    {subtitle && (
                        <p className="text-sm text-clinical-slate-500">{subtitle}</p>
                    )}

                    {trend && (
                        <div className="flex items-center gap-1 mt-2">
                            <span className={cn('text-sm font-medium', colors.trend)}>
                                {trend.isPositive ? '↑' : '↓'} {Math.abs(trend.value)}%
                            </span>
                            <span className="text-xs text-clinical-slate-500">vs last month</span>
                        </div>
                    )}
                </div>

                <div className={cn('p-3 rounded-lg', colors.bg)}>
                    <Icon className={cn('h-6 w-6', colors.icon)} />
                </div>
            </div>
        </div>
    );
};
