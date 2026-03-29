import React, { useState } from 'react';
import {
    LayoutDashboard,
    Users,
    Stethoscope,
    Calendar,
    CreditCard,
    Menu,
    X,
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { SidebarItem } from './SidebarItem';

interface SidebarProps {
    className?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({ className }) => {
    const [collapsed, setCollapsed] = useState(false);

    const navigationItems = [
        { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
        { to: '/patients', icon: Users, label: 'Patients' },
        { to: '/appointments', icon: Calendar, label: 'Appointments' },
        { to: '/doctors', icon: Stethoscope, label: 'Doctors' },
        { to: '/billing', icon: CreditCard, label: 'Billing' },
    ];

    return (
        <aside
            className={cn(
                'h-full bg-white border-r border-clinical-slate-200 transition-all duration-300 flex flex-col',
                collapsed ? 'w-16' : 'w-64',
                className
            )}
        >
            {/* Header with Logo and Toggle */}
            <div className="h-16 flex items-center justify-between px-4 border-b border-clinical-slate-200">
                {!collapsed && (
                    <div className="flex items-center gap-2">
                        <div className="h-8 w-8 bg-clinical-sky-600 rounded-lg flex items-center justify-center">
                            <Stethoscope className="h-5 w-5 text-white" />
                        </div>
                        <span className="font-semibold text-clinical-slate-900">
                            MediCare HMS
                        </span>
                    </div>
                )}

                <button
                    onClick={() => setCollapsed(!collapsed)}
                    className={cn(
                        'p-2 rounded-md hover:bg-clinical-slate-100 transition-colors text-clinical-slate-600',
                        collapsed && 'mx-auto'
                    )}
                    aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                >
                    {collapsed ? <Menu className="h-5 w-5" /> : <X className="h-5 w-5" />}
                </button>
            </div>

            {/* Navigation Items */}
            <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
                {navigationItems.map((item) => (
                    <SidebarItem
                        key={item.to}
                        to={item.to}
                        icon={item.icon}
                        label={item.label}
                        collapsed={collapsed}
                    />
                ))}
            </nav>

            {/* Footer (User info or collapse hint) */}
            {!collapsed && (
                <div className="p-4 border-t border-clinical-slate-200">
                    <p className="text-xs text-clinical-slate-500 text-center">
                        Clinical Modern v1.0
                    </p>
                </div>
            )}
        </aside>
    );
};
