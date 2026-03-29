import React from 'react';
import { Search, Bell, User } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { cn } from '../../lib/utils';

interface TopBarProps {
    className?: string;
}

export const TopBar: React.FC<TopBarProps> = ({ className }) => {
    const { user, logout } = useAuth();
    const [showUserMenu, setShowUserMenu] = React.useState(false);

    return (
        <header
            className={cn(
                'h-16 bg-white border-b border-clinical-slate-200 flex items-center justify-between px-6',
                className
            )}
        >
            {/* Left: Page Title */}
            <div>
                <h1 className="text-xl font-semibold text-clinical-slate-900">
                    Hospital Management System
                </h1>
            </div>

            {/* Right: Search, Notifications, User */}
            <div className="flex items-center gap-4">
                {/* Search Button (placeholder for global search) */}
                <button
                    className="p-2 rounded-md hover:bg-clinical-slate-100 text-clinical-slate-600 transition-colors"
                    aria-label="Search"
                >
                    <Search className="h-5 w-5" />
                </button>

                {/* Notifications */}
                <button
                    className="relative p-2 rounded-md hover:bg-clinical-slate-100 text-clinical-slate-600 transition-colors"
                    aria-label="Notifications"
                >
                    <Bell className="h-5 w-5" />
                    {/* Notification Badge */}
                    <span className="absolute top-1 right-1 h-2 w-2 bg-status-error rounded-full" />
                </button>

                {/* User Menu */}
                <div className="relative">
                    <button
                        onClick={() => setShowUserMenu(!showUserMenu)}
                        className="flex items-center gap-2 p-2 rounded-md hover:bg-clinical-slate-100 transition-colors"
                    >
                        <div className="h-8 w-8 bg-clinical-sky-600 rounded-full flex items-center justify-center">
                            <User className="h-4 w-4 text-white" />
                        </div>
                        <div className="text-left hidden md:block">
                            <p className="text-sm font-medium text-clinical-slate-900">
                                {user?.username || 'User'}
                            </p>
                            <p className="text-xs text-clinical-slate-500">
                                {user?.role || 'ROLE_ADMIN'}
                            </p>
                        </div>
                    </button>

                    {/* Dropdown Menu */}
                    {showUserMenu && (
                        <>
                            {/* Backdrop to close menu */}
                            <div
                                className="fixed inset-0 z-10"
                                onClick={() => setShowUserMenu(false)}
                            />

                            {/* Menu */}
                            <div className="absolute right-0 mt-2 w-48 bg-white border border-clinical-slate-200 rounded-lg shadow-lg z-20 py-1">
                                <button
                                    onClick={() => {
                                        logout();
                                        setShowUserMenu(false);
                                    }}
                                    className="w-full text-left px-4 py-2 text-sm text-clinical-slate-700 hover:bg-clinical-slate-100 transition-colors"
                                >
                                    Logout
                                </button>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </header>
    );
};
