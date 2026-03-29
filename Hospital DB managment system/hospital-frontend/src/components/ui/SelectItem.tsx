import React from 'react';
import { cn } from '../../lib/utils';

export interface SelectItemProps extends React.ButtonHTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  value?: string;
}

export const SelectItem: React.FC<SelectItemProps> = ({ 
  children, 
  className, 
  value,
  ...props 
}) => {
  return (
    <div
      className={cn(
        'relative flex w-full cursor-default select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none focus:bg-accent focus:text-accent-foreground',
        className
      )}
      value={value}
      {...props}
    >
      {children}
    </div>
  );
};
