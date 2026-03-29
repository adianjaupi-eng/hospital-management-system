import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Users,
    Calendar,
    AlertCircle,
    TrendingUp,
    UserPlus,
    CalendarPlus,
    FileText,
    Activity
} from 'lucide-react';
import { MetricCard } from '../../components/dashboard/MetricCard';
import { UpcomingAppointments } from '../../components/dashboard/UpcomingAppointments';
import { RecentActivity, generateMockActivities } from '../../components/dashboard/RecentActivity';
import { QuickActions } from '../../components/dashboard/QuickActions';
import { SearchBar } from '../../components/ui';
import { mockPatients, mockAppointments } from '../../lib/mockData';

export const Dashboard = () => {
    const navigate = useNavigate();
    const [searchQuery, setSearchQuery] = useState('');

    // Calculate metrics
    const totalPatients = mockPatients.length;
    const todayAppointments = mockAppointments.filter(
        apt => apt.appointmentDate === new Date().toISOString().split('T')[0]
    ).length;
    const scheduledAppointments = mockAppointments.filter(
        apt => apt.status === 'Scheduled'
    ).length;
    const alerts = 3; // Mock critical alerts

    const quickActions = [
        {
            label: 'New Patient',
            icon: UserPlus,
            color: 'blue' as const,
            onClick: () => navigate('/patients/register'),
        },
        {
            label: 'Schedule Appointment',
            icon: CalendarPlus,
            color: 'green' as const,
            onClick: () => navigate('/appointments/new'),
        },
        {
            label: 'Medical Records',
            icon: FileText,
            color: 'purple' as const,
            onClick: () => navigate('/patients'),
        },
        {
            label: 'View Reports',
            icon: Activity,
            color: 'orange' as const,
            onClick: () => alert('Reports feature coming soon!'),
        },
    ];

    const recentActivities = React.useMemo(() => generateMockActivities(15), []);

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-clinical-slate-900">Dashboard</h1>
                <p className="text-clinical-slate-600 mt-1">
                    Welcome back! Here's what's happening today.
                </p>
            </div>

            {/* Search Bar */}
            <div className="bg-white rounded-lg border border-clinical-slate-200 p-4">
                <SearchBar
                    value={searchQuery}
                    onChange={setSearchQuery}
                    placeholder="Search patients by name, ID, or phone number..."
                    className="w-full"
                />
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <MetricCard
                    title="Total Patients"
                    value={totalPatients}
                    icon={Users}
                    trend={{ value: 12, isPositive: true }}
                    subtitle="Active patients"
                    color="blue"
                />
                <MetricCard
                    title="Today's Appointments"
                    value={todayAppointments}
                    icon={Calendar}
                    subtitle={`${scheduledAppointments} scheduled`}
                    color="green"
                />
                <MetricCard
                    title="Pending Tasks"
                    value={scheduledAppointments}
                    icon={TrendingUp}
                    trend={{ value: 3, isPositive: false }}
                    subtitle="Require attention"
                    color="orange"
                />
                <MetricCard
                    title="Critical Alerts"
                    value={alerts}
                    icon={AlertCircle}
                    subtitle="Urgent notifications"
                    color="red"
                />
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column - 2/3 width */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Upcoming Appointments */}
                    <UpcomingAppointments appointments={mockAppointments} maxItems={6} />

                    {/* Recent Activity */}
                    <RecentActivity activities={recentActivities} maxItems={10} />
                </div>

                {/* Right Column - 1/3 width */}
                <div className="space-y-6">
                    {/* Quick Actions */}
                    <QuickActions actions={quickActions} />

                    {/* System Status Card */}
                    <div className="bg-white rounded-lg border border-clinical-slate-200 p-6">
                        <h3 className="text-lg font-semibold text-clinical-slate-900 mb-4">
                            System Status
                        </h3>
                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <span className="text-sm text-clinical-slate-600">Server Status</span>
                                <span className="flex items-center gap-2 text-sm font-medium text-status-success">
                                    <span className="h-2 w-2 bg-status-success rounded-full animate-pulse" />
                                    Online
                                </span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-sm text-clinical-slate-600">Database</span>
                                <span className="flex items-center gap-2 text-sm font-medium text-status-success">
                                    <span className="h-2 w-2 bg-status-success rounded-full animate-pulse" />
                                    Connected
                                </span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-sm text-clinical-slate-600">Last Backup</span>
                                <span className="text-sm text-clinical-slate-600">2 hours ago</span>
                            </div>
                        </div>
                    </div>

                    {/* Statistics Card */}
                    <div className="bg-gradient-to-br from-clinical-sky-600 to-clinical-sky-700 rounded-lg p-6 text-white">
                        <h3 className="text-lg font-semibold mb-4">This Week</h3>
                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <span className="text-sm opacity-90">New Patients</span>
                                <span className="text-2xl font-bold">12</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-sm opacity-90">Appointments</span>
                                <span className="text-2xl font-bold">47</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-sm opacity-90">Completed</span>
                                <span className="text-2xl font-bold">38</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
