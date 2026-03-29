import React from 'react';
import { LucideIcon } from 'lucide-react';
import { cn } from '../../lib/utils';

interface QuickAction {
    label: string;
    icon: LucideIcon;
    color: 'blue' | 'green' | 'purple' | 'orange';
    onClick: () => void;
}

interface QuickActionsProps {
    actions: QuickAction[];
}

const colorClasses = {
    blue: 'bg-clinical-sky-600 hover:bg-clinical-sky-700',
    green: 'bg-green-600 hover:bg-green-700',
    purple: 'bg-purple-600 hover:bg-purple-700',
    orange: 'bg-orange-600 hover:bg-orange-700',
};

export const QuickActions: React.FC<QuickActionsProps> = ({ actions }) => {
    return (
        <div className="bg-white rounded-lg border border-clinical-slate-200 p-6">
            <h3 className="text-lg font-semibold text-clinical-slate-900 mb-4">
                Quick Actions
            </h3>

            <div className="grid grid-cols-2 gap-3">
                {actions.map((action, index) => {
                    const Icon = action.icon;
                    return (
                        <button
                            key={index}
                            onClick={action.onClick}
                            className={cn(
                                'flex flex-col items-center justify-center p-4 rounded-lg text-white transition-all duration-200 hover:scale-105 active:scale-95',
                                colorClasses[action.color]
                            )}
                        >
                            <Icon className="h-6 w-6 mb-2" />
                            <span className="text-sm font-medium text-center">{action.label}</span>
                        </button>
                    );
                })}
            </div>
        </div>
    );
};
