import React from 'react';

export interface SelectValueProps {
  children?: React.ReactNode;
  placeholder?: string;
}

export const SelectValue: React.FC<SelectValueProps> = ({ 
  children, 
  placeholder 
}) => {
  return (
    <span>
      {children || placeholder}
    </span>
  );
};
