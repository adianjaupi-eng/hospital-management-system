import React from 'react';
import { CheckIcon } from 'lucide-react';
import { cn } from '../../lib/utils';

interface CheckboxProps extends React.InputHTMLAttributes<HTMLInputElement> {
    onCheckedChange?: (checked: boolean) => void;
}

export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
    ({ className, onCheckedChange, checked, ...props }, ref) => {
        const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
            onCheckedChange?.(e.target.checked);
            props.onChange?.(e);
        };

        return (
            <div className="relative inline-flex items-center">
                <input
                    type="checkbox"
                    ref={ref}
                    checked={checked}
                    onChange={handleChange}
                    className="peer sr-only"
                    {...props}
                />
                <div
                    className={cn(
                        'h-5 w-5 rounded border-2 border-clinical-slate-300',
                        'peer-checked:bg-clinical-sky-600 peer-checked:border-clinical-sky-600',
                        'peer-focus-visible:ring-2 peer-focus-visible:ring-clinical-sky-500 peer-focus-visible:ring-offset-2',
                        'transition-all duration-150',
                        'cursor-pointer',
                        'flex items-center justify-center',
                        className
                    )}
                >
                    {checked && <CheckIcon className="h-3 w-3 text-white" />}
                </div>
            </div>
        );
    }
);

Checkbox.displayName = 'Checkbox';
