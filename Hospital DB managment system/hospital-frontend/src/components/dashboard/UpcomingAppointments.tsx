import React from 'react';
import { Calendar, Clock, User } from 'lucide-react';
import { Appointment } from '../../types';
import { Badge } from '../ui/Badge';

interface UpcomingAppointmentsProps {
    appointments: Appointment[];
    maxItems?: number;
}

export const UpcomingAppointments: React.FC<UpcomingAppointmentsProps> = ({
    appointments,
    maxItems = 5,
}) => {
    const upcomingAppointments = appointments
        .filter(apt => apt.status === 'Scheduled')
        .slice(0, maxItems);

    return (
        <div className="bg-white rounded-lg border border-clinical-slate-200 p-6">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-clinical-slate-900">
                    Upcoming Appointments
                </h3>
                <Badge variant="info">{upcomingAppointments.length} Today</Badge>
            </div>

            <div className="space-y-3">
                {upcomingAppointments.length > 0 ? (
                    upcomingAppointments.map((appointment) => (
                        <div
                            key={appointment.appointmentId}
                            className="flex items-start gap-3 p-3 rounded-lg hover:bg-clinical-slate-50 transition-colors cursor-pointer border border-clinical-slate-100"
                        >
                            <div className="p-2 bg-clinical-sky-100 rounded-lg">
                                <Calendar className="h-4 w-4 text-clinical-sky-600" />
                            </div>

                            <div className="flex-1 min-w-0">
                                <p className="font-medium text-clinical-slate-900 truncate">
                                    {appointment.patientName}
                                </p>
                                <p className="text-sm text-clinical-slate-600 truncate">
                                    {appointment.reason}
                                </p>
                                <div className="flex items-center gap-3 mt-1 text-xs text-clinical-slate-500">
                                    <span className="flex items-center gap-1">
                                        <Clock className="h-3 w-3" />
                                        {appointment.appointmentTime}
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <User className="h-3 w-3" />
                                        {appointment.doctorName}
                                    </span>
                                </div>
                            </div>

                            <Badge variant="info" className="text-xs">
                                {appointment.appointmentTime}
                            </Badge>
                        </div>
                    ))
                ) : (
                    <div className="text-center py-8 text-clinical-slate-500">
                        <Calendar className="h-12 w-12 mx-auto mb-2 opacity-50" />
                        <p>No upcoming appointments</p>
                    </div>
                )}
            </div>

            {upcomingAppointments.length > 0 && (
                <button className="w-full mt-4 text-sm text-clinical-sky-600 hover:text-clinical-sky-700 font-medium">
                    View All Appointments →
                </button>
            )}
        </div>
    );
};
