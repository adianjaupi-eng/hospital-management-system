import React from 'react';
import { cn } from '../../lib/utils';

type BadgeVariant = 'success' | 'warning' | 'error' | 'info';

interface BadgeProps {
    variant: BadgeVariant;
    children: React.ReactNode;
    className?: string;
}

export const Badge: React.FC<BadgeProps> = ({ variant, children, className }) => {
    return (
        <span
            className={cn(
                'badge',
                variant === 'success' && 'badge-success',
                variant === 'warning' && 'badge-warning',
                variant === 'error' && 'badge-error',
                variant === 'info' && 'badge-info',
                className
            )}
        >
            {children}
        </span>
    );
};
