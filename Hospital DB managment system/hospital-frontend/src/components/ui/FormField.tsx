import React from 'react';
import { AlertCircle } from 'lucide-react';
import { cn } from '../../lib/utils';
import { Input } from './Input';

interface FormFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label: string;
    required?: boolean;
    error?: string;
    helpText?: string;
    className?: string;
}

export const FormField = React.forwardRef<HTMLInputElement, FormFieldProps>(
    ({ label, required, error, helpText, className, ...inputProps }, ref) => {
        return (
            <div className={cn('mb-4', className)}>
                {/* Label */}
                <label className="block text-sm font-medium text-clinical-slate-700 mb-2">
                    {label}
                    {required && <span className="text-status-error ml-1">*</span>}
                </label>

                {/* Input */}
                <Input ref={ref} error={!!error} {...inputProps} />

                {/* Help Text */}
                {helpText && !error && (
                    <p className="text-sm text-clinical-slate-500 mt-1">{helpText}</p>
                )}

                {/* Error Message */}
                {error && (
                    <div className="flex items-center gap-1 text-sm text-status-error mt-1">
                        <AlertCircle className="h-4 w-4" />
                        <span>{error}</span>
                    </div>
                )}
            </div>
        );
    }
);

FormField.displayName = 'FormField';
