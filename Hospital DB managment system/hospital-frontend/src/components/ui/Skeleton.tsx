import React from 'react';
import { cn } from '../../lib/utils';

interface SkeletonProps {
    className?: string;
    width?: string | number;
    height?: string | number;
    variant?: 'text' | 'circular' | 'rectangular';
}

export const Skeleton: React.FC<SkeletonProps> = ({
    className,
    width,
    height,
    variant = 'rectangular',
}) => {
    const style: React.CSSProperties = {};

    if (width) {
        style.width = typeof width === 'number' ? `${width}px` : width;
    }

    if (height) {
        style.height = typeof height === 'number' ? `${height}px` : height;
    }

    return (
        <div
            className={cn(
                'skeleton',
                variant === 'text' && 'h-4 w-full rounded',
                variant === 'circular' && 'rounded-full',
                variant === 'rectangular' && 'rounded-md',
                className
            )}
            style={style}
        />
    );
};

interface SkeletonTableProps {
    rows?: number;
    columns?: number;
}

export const SkeletonTable: React.FC<SkeletonTableProps> = ({
    rows = 5,
    columns = 4,
}) => {
    return (
        <div className="space-y-3">
            {/* Header */}
            <div className="flex gap-4">
                {Array.from({ length: columns }).map((_, i) => (
                    <Skeleton key={i} className="h-8 flex-1" />
                ))}
            </div>

            {/* Rows */}
            {Array.from({ length: rows }).map((_, rowIndex) => (
                <div key={rowIndex} className="flex gap-4">
                    {Array.from({ length: columns }).map((_, colIndex) => (
                        <Skeleton key={colIndex} className="h-12 flex-1" />
                    ))}
                </div>
            ))}
        </div>
    );
};
