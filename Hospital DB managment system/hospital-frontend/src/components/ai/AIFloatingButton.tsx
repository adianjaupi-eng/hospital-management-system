import React, { useState } from 'react';
import { Bot } from 'lucide-react';
import { cn } from '../../lib/utils';

interface AIFloatingButtonProps {
    onClick: () => void;
    hasUnread?: boolean;
}

export const AIFloatingButton: React.FC<AIFloatingButtonProps> = ({
    onClick,
    hasUnread = false,
}) => {
    const [isHovered, setIsHovered] = useState(false);

    return (
        <button
            onClick={onClick}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            className={cn(
                'fixed bottom-4 right-4 z-40',
                'h-14 rounded-full shadow-lg transition-all duration-300',
                'flex items-center gap-2 overflow-hidden',
                'bg-gradient-to-r from-clinical-sky-600 to-clinical-sky-700 text-white',
                'hover:shadow-xl hover:scale-105',
                'focus:outline-none focus:ring-4 focus:ring-clinical-sky-500/50',
                isHovered ? 'w-48 px-5' : 'w-14 px-0 justify-center'
            )}
            aria-label="Open AI Medical Assistant"
        >
            {/* Icon */}
            <div className="relative flex-shrink-0">
                <Bot className="h-6 w-6" />
                {hasUnread && (
                    <span className="absolute -top-1 -right-1 h-3 w-3 bg-status-error rounded-full border-2 border-white" />
                )}
            </div>

            {/* Text (visible on hover) */}
            {isHovered && (
                <span className="font-medium text-sm whitespace-nowrap animate-fadeIn">
                    AI Assistant
                </span>
            )}
        </button>
    );
};
