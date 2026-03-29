import React from 'react';
import { NavLink } from 'react-router-dom';
import { LucideIcon } from 'lucide-react';
import { cn } from '../../lib/utils';

interface SidebarItemProps {
    to: string;
    icon: LucideIcon;
    label: string;
    collapsed?: boolean;
}

export const SidebarItem: React.FC<SidebarItemProps> = ({
    to,
    icon: Icon,
    label,
    collapsed = false,
}) => {
    return (
        <NavLink
            to={to}
            className={({ isActive }) =>
                cn(
                    'flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-150',
                    'text-clinical-slate-600 hover:bg-clinical-slate-100 hover:text-clinical-slate-900',
                    isActive &&
                    'bg-clinical-sky-100 text-clinical-sky-700 font-medium hover:bg-clinical-sky-100',
                    collapsed && 'justify-center'
                )
            }
        >
            <Icon className="h-5 w-5 flex-shrink-0" />
            {!collapsed && <span className="text-sm">{label}</span>}
        </NavLink>
    );
};
