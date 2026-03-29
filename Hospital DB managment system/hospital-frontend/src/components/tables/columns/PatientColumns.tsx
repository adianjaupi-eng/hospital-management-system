import { ColumnDef } from '@tanstack/react-table';
import { format } from 'date-fns';
import { Eye, Edit, Trash2 } from 'lucide-react';
import { Patient } from '../../../types';
import { Checkbox } from '../../ui/Checkbox';
import { Badge } from '../../ui/Badge';

export const patientColumns: ColumnDef<Patient>[] = [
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
        accessorKey: 'patientId',
        header: 'ID',
        cell: ({ row }) => (
            <span className="font-mono text-clinical-slate-700 font-medium">
                #{row.getValue('patientId')}
            </span>
        ),
    },
    {
        accessorKey: 'firstName',
        header: 'First Name',
        cell: ({ row }) => (
            <span className="font-medium text-clinical-slate-900">
                {row.getValue('firstName')}
            </span>
        ),
    },
    {
        accessorKey: 'lastName',
        header: 'Last Name',
        cell: ({ row }) => (
            <span className="font-medium text-clinical-slate-900">
                {row.getValue('lastName')}
            </span>
        ),
    },
    {
        accessorKey: 'dateOfBirth',
        header: 'Date of Birth',
        cell: ({ row }) => {
            const dob = row.getValue('dateOfBirth') as string;
            try {
                return <span>{format(new Date(dob), 'MMM dd, yyyy')}</span>;
            } catch {
                return <span>{dob}</span>;
            }
        },
    },
    {
        accessorKey: 'gender',
        header: 'Gender',
        cell: ({ row }) => {
            const gender = row.getValue('gender') as string;
            return (
                <Badge variant={gender === 'Male' ? 'info' : 'success'}>
                    {gender}
                </Badge>
            );
        },
    },
    {
        accessorKey: 'contactNumber',
        header: 'Contact',
        cell: ({ row }) => (
            <span className="font-mono text-sm">{row.getValue('contactNumber')}</span>
        ),
    },
    {
        accessorKey: 'email',
        header: 'Email',
        cell: ({ row }) => (
            <span className="text-clinical-sky-600">{row.getValue('email')}</span>
        ),
    },
    {
        id: 'actions',
        header: '',
        cell: ({ row }) => {
            const patient = row.original;

            return (
                <div className="flex items-center gap-2">
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            // Navigate to patient detail
                            window.location.href = `/patients/${patient.patientId}`;
                        }}
                        className="p-2 hover:bg-clinical-slate-100 rounded transition-colors"
                        title="View Patient"
                    >
                        <Eye className="h-4 w-4 text-clinical-slate-600" />
                    </button>
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            // Open edit modal
                            console.log('Edit patient:', patient);
                        }}
                        className="p-2 hover:bg-clinical-slate-100 rounded transition-colors"
                        title="Edit Patient"
                    >
                        <Edit className="h-4 w-4 text-clinical-slate-600" />
                    </button>
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            // Confirm delete
                            if (confirm(`Delete patient ${patient.firstName} ${patient.lastName}?`)) {
                                console.log('Delete patient:', patient);
                            }
                        }}
                        className="p-2 hover:bg-red-100 rounded transition-colors"
                        title="Delete Patient"
                    >
                        <Trash2 className="h-4 w-4 text-red-600" />
                    </button>
                </div>
            );
        },
    },
];
