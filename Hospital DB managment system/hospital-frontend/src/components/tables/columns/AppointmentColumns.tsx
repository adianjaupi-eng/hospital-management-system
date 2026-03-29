import { ColumnDef } from '@tanstack/react-table';
import { format } from 'date-fns';
import { Eye, Edit, Trash2, Calendar } from 'lucide-react';
import { Appointment } from '../../../types';
import { Checkbox } from '../../ui/Checkbox';
import { Badge } from '../../ui/Badge';

export const appointmentColumns: ColumnDef<Appointment>[] = [
    {
        id: 'select',
        header: ({ table }) => (
            <Checkbox
                checked={table.getIsAllPageRowsSelected()}
                onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
                aria-label="Select all"
            />
        ),
        cell: ({ row }) => (
            <Checkbox
                checked={row.getIsSelected()}
                onCheckedChange={(value) => row.toggleSelected(!!value)}
                aria-label="Select row"
            />
        ),
        enableSorting: false,
        enableHiding: false,
    },
    {
        accessorKey: 'appointmentId',
        header: 'ID',
        cell: ({ row }) => (
            <span className="font-mono text-clinical-slate-700 font-medium">
                #{row.getValue('appointmentId')}
            </span>
        ),
    },
    {
        accessorKey: 'patientName',
        header: 'Patient',
        cell: ({ row }) => (
            <div className="flex flex-col">
                <span className="font-medium text-clinical-slate-900">
                    {row.getValue('patientName')}
                </span>
                <span className="text-xs text-clinical-slate-500">
                    ID: #{row.original.patientId}
                </span>
            </div>
        ),
    },
    {
        accessorKey: 'doctorName',
        header: 'Doctor',
        cell: ({ row }) => (
            <div className="flex flex-col">
                <span className="font-medium text-clinical-slate-900">
                    {row.getValue('doctorName')}
                </span>
                <span className="text-xs text-clinical-slate-500">
                    ID: #{row.original.doctorId}
                </span>
            </div>
        ),
    },
    {
        accessorKey: 'appointmentDate',
        header: 'Date',
        cell: ({ row }) => {
            const date = row.getValue('appointmentDate') as string;
            const time = row.original.appointmentTime;
            try {
                return (
                    <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-clinical-slate-400" />
                        <div className="flex flex-col">
                            <span className="font-medium">{format(new Date(date), 'MMM dd, yyyy')}</span>
                            <span className="text-xs text-clinical-slate-500">{time}</span>
                        </div>
                    </div>
                );
            } catch {
                return <span>{date}</span>;
            }
        },
    },
    {
        accessorKey: 'reason',
        header: 'Reason',
        cell: ({ row }) => (
            <span className="max-w-xs truncate block" title={row.getValue('reason')}>
                {row.getValue('reason')}
            </span>
        ),
    },
    {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => {
            const status = row.getValue('status') as 'Scheduled' | 'Completed' | 'Cancelled';
            const variants: Record<typeof status, 'info' | 'success' | 'error'> = {
                Scheduled: 'info',
                Completed: 'success',
                Cancelled: 'error',
            };
            return <Badge variant={variants[status]}>{status}</Badge>;
        },
    },
    {
        id: 'actions',
        header: '',
        cell: ({ row }) => {
            const appointment = row.original;

            return (
                <div className="flex items-center gap-2">
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            window.location.href = `/appointments/${appointment.appointmentId}`;
                        }}
                        className="p-2 hover:bg-clinical-slate-100 rounded transition-colors"
                        title="View Appointment"
                    >
                        <Eye className="h-4 w-4 text-clinical-slate-600" />
                    </button>
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            console.log('Edit appointment:', appointment);
                        }}
                        className="p-2 hover:bg-clinical-slate-100 rounded transition-colors"
                        title="Edit Appointment"
                    >
                        <Edit className="h-4 w-4 text-clinical-slate-600" />
                    </button>
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            if (confirm(`Cancel appointment for ${appointment.patientName}?`)) {
                                console.log('Cancel appointment:', appointment);
                            }
                        }}
                        className="p-2 hover:bg-red-100 rounded transition-colors"
                        title="Cancel Appointment"
                    >
                        <Trash2 className="h-4 w-4 text-red-600" />
                    </button>
                </div>
            );
        },
    },
];
