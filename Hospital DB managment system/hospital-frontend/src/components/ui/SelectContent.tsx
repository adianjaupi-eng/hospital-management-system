import React from 'react';
import { cn } from '../../lib/utils';

export interface SelectContentProps {
  children: React.ReactNode;
  className?: string;
}

export const SelectContent: React.FC<SelectContentProps> = ({ 
  children, 
  className 
}) => {
  return (
    <div className={cn(
      'relative z-50 min-w-[8rem] overflow-hidden rounded-md border bg-popover text-popover-foreground shadow-md',
      className
    )}>
      {children}
    </div>
  );
};
