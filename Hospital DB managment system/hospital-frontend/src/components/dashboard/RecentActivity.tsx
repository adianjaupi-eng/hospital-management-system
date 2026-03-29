import React from 'react';
import { UserPlus, Calendar, FileText, Activity, CheckCircle, XCircle } from 'lucide-react';
import { cn } from '../../lib/utils';

interface ActivityItem {
    id: string;
    type: 'patient_registered' | 'appointment_scheduled' | 'prescription_issued' | 'lab_result' | 'appointment_completed' | 'appointment_cancelled';
    description: string;
    timestamp: Date;
    user?: string;
}

const activityIcons = {
    patient_registered: UserPlus,
    appointment_scheduled: Calendar,
    prescription_issued: FileText,
    lab_result: Activity,
    appointment_completed: CheckCircle,
    appointment_cancelled: XCircle,
};

const activityColors = {
    patient_registered: 'text-clinical-sky-600 bg-clinical-sky-100',
    appointment_scheduled: 'text-clinical-sky-600 bg-clinical-sky-100',
    prescription_issued: 'text-purple-600 bg-purple-100',
    lab_result: 'text-orange-600 bg-orange-100',
    appointment_completed: 'text-status-success bg-status-success-bg',
    appointment_cancelled: 'text-status-error bg-status-error-bg',
};

interface RecentActivityProps {
    activities: ActivityItem[];
    maxItems?: number;
}

export const RecentActivity: React.FC<RecentActivityProps> = ({
    activities,
    maxItems = 10,
}) => {
    const recentActivities = activities.slice(0, maxItems);

    const getRelativeTime = (timestamp: Date) => {
        const now = new Date();
        const diffMs = now.getTime() - timestamp.getTime();
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        return `${diffDays}d ago`;
    };

    return (
        <div className="bg-white rounded-lg border border-clinical-slate-200 p-6">
            <h3 className="text-lg font-semibold text-clinical-slate-900 mb-4">
                Recent Activity
            </h3>

            <div className="space-y-3">
                {recentActivities.map((activity) => {
                    const Icon = activityIcons[activity.type];
                    const colorClass = activityColors[activity.type];

                    return (
                        <div
                            key={activity.id}
                            className="flex items-start gap-3 pb-3 border-b border-clinical-slate-100 last:border-0 last:pb-0"
                        >
                            <div className={cn('p-2 rounded-lg', colorClass)}>
                                <Icon className="h-4 w-4" />
                            </div>

                            <div className="flex-1 min-w-0">
                                <p className="text-sm text-clinical-slate-900">{activity.description}</p>
                                <div className="flex items-center gap-2 mt-1">
                                    <span className="text-xs text-clinical-slate-500">
                                        {getRelativeTime(activity.timestamp)}
                                    </span>
                                    {activity.user && (
                                        <>
                                            <span className="text-xs text-clinical-slate-400">•</span>
                                            <span className="text-xs text-clinical-slate-500">{activity.user}</span>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

// Generate mock activity data
export const generateMockActivities = (count: number = 15): ActivityItem[] => {
    const activities: ActivityItem[] = [];
    const types: ActivityItem['type'][] = [
        'patient_registered',
        'appointment_scheduled',
        'prescription_issued',
        'lab_result',
        'appointment_completed',
        'appointment_cancelled',
    ];

    const descriptions = {
        patient_registered: ['New patient John Doe registered', 'Patient Emma Wilson added to system', 'Michael Brown registered'],
        appointment_scheduled: ['Appointment scheduled for Sarah Johnson', 'Follow-up booked for Robert Lee', 'Annual checkup scheduled'],
        prescription_issued: ['Prescription issued for hypertension', 'Medication refill approved', 'New prescription for diabetes'],
        lab_result: ['Blood test results available', 'X-ray results uploaded', 'Lab report completed'],
        appointment_completed: ['Checkup with Dr. Smith completed', 'Consultation finished', 'Follow-up visit completed'],
        appointment_cancelled: ['Appointment cancelled by patient', 'Emergency cancellation', 'Rescheduling requested'],
    };

    const users = ['Dr. Smith', 'Dr. Johnson', 'Nurse Wilson', 'Dr. Brown', 'Admin'];

    for (let i = 0; i < count; i++) {
        const type = types[Math.floor(Math.random() * types.length)];
        const descArray = descriptions[type];
        const timestamp = new Date();
        timestamp.setMinutes(timestamp.getMinutes() - Math.floor(Math.random() * 1440)); // Random time within last 24 hours

        activities.push({
            id: `activity-${i}`,
            type,
            description: descArray[Math.floor(Math.random() * descArray.length)],
            timestamp,
            user: users[Math.floor(Math.random() * users.length)],
        });
    }

    return activities.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
};
