import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from '../navigation/Sidebar';
import { TopBar } from '../navigation/TopBar';
import { AIAssistant, AIFloatingButton } from '../ai';

export const Layout = () => {
    const [isAIAssistantOpen, setIsAIAssistantOpen] = useState(false);

    return (
        <div className="h-screen flex overflow-hidden bg-clinical-slate-50">
            {/* Sidebar */}
            <Sidebar />

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col overflow-hidden">
                {/* Top Bar */}
                <TopBar />

                {/* Page Content */}
                <main className="flex-1 overflow-y-auto p-6">
                    <Outlet />
                </main>
            </div>

            {/* AI Assistant */}
            {!isAIAssistantOpen && (
                <AIFloatingButton onClick={() => setIsAIAssistantOpen(true)} />
            )}
            <AIAssistant
                isOpen={isAIAssistantOpen}
                onClose={() => setIsAIAssistantOpen(false)}
            />
        </div>
    );
};
