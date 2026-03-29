import React from 'react';
import { cn } from '../../lib/utils';

interface CardProps {
    children: React.ReactNode;
    className?: string;
}

interface CardHeaderProps {
    children: React.ReactNode;
    className?: string;
}

interface CardTitleProps {
    children: React.ReactNode;
    className?: string;
}

interface CardContentProps {
    children: React.ReactNode;
    className?: string;
}

export const Card: React.FC<CardProps> = ({ children, className }) => {
    return <div className={cn('card', className)}>{children}</div>;
};

export const CardHeader: React.FC<CardHeaderProps> = ({ children, className }) => {
    return (
        <div className={cn('mb-4 pb-4 border-b border-clinical-slate-200', className)}>
            {children}
        </div>
    );
};

export const CardTitle: React.FC<CardTitleProps> = ({ children, className }) => {
    return (
        <h3 className={cn('text-lg font-semibold text-clinical-slate-800', className)}>
            {children}
        </h3>
    );
};

export const CardContent: React.FC<CardContentProps> = ({ children, className }) => {
    return <div className={cn('', className)}>{children}</div>;
};
