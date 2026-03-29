import React, { useState, useRef, useEffect } from 'react';
import { X, Send, Bot, User, Loader2, Minimize2 } from 'lucide-react';
import { cn } from '../../lib/utils';

interface Message {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    timestamp: Date;
}

interface AIAssistantProps {
    isOpen: boolean;
    onClose: () => void;
}

export const AIAssistant: React.FC<AIAssistantProps> = ({ isOpen, onClose }) => {
    const [messages, setMessages] = useState<Message[]>([
        {
            id: '1',
            role: 'assistant',
            content: 'Hello! I\'m your medical AI assistant. I can help you with:\n\n• ICD-10 code lookup\n• Medication information\n• Clinical decision support\n• Patient documentation\n• Medical terminology\n\nHow can I assist you today?',
            timestamp: new Date(),
        },
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isMinimized, setIsMinimized] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSendMessage = async () => {
        if (!input.trim() || isLoading) return;

        const userMessage: Message = {
            id: Date.now().toString(),
            role: 'user',
            content: input.trim(),
            timestamp: new Date(),
        };

        setMessages((prev) => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        try {
            // Import AI service
            const { sendMessageToAI } = await import('../../services/aiService');

            // Build conversation history
            const conversationHistory = messages.map(m => ({
                role: m.role,
                content: m.content,
            }));
            conversationHistory.push({
                role: 'user',
                content: userMessage.content,
            });

            // Get AI response
            const aiResponseText = await sendMessageToAI(conversationHistory);

            const aiResponse: Message = {
                id: (Date.now() + 1).toString(),
                role: 'assistant',
                content: aiResponseText,
                timestamp: new Date(),
            };

            setMessages((prev) => [...prev, aiResponse]);
        } catch (error) {
            console.error('AI Error:', error);
            const errorMessage: Message = {
                id: (Date.now() + 1).toString(),
                role: 'assistant',
                content: `I apologize, but I encountered an error: ${error instanceof Error ? error.message : 'Unknown error'}\n\nPlease try again or contact support if the issue persists.`,
                timestamp: new Date(),
            };
            setMessages((prev) => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    };

    if (!isOpen) return null;

    return (
        <div
            className={cn(
                'fixed bottom-4 right-4 bg-white border border-clinical-slate-200 rounded-lg shadow-lg z-50 flex flex-col transition-all duration-300',
                isMinimized ? 'h-14 w-80' : 'h-[600px] w-96'
            )}
        >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-clinical-slate-200 bg-gradient-to-r from-clinical-sky-600 to-clinical-sky-700 text-white rounded-t-lg">
                <div className="flex items-center gap-2">
                    <Bot className="h-5 w-5" />
                    <h3 className="font-semibold">Medical AI Assistant</h3>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => setIsMinimized(!isMinimized)}
                        className="p-1 hover:bg-clinical-sky-800 rounded transition-colors"
                        aria-label={isMinimized ? 'Expand' : 'Minimize'}
                    >
                        <Minimize2 className="h-4 w-4" />
                    </button>
                    <button
                        onClick={onClose}
                        className="p-1 hover:bg-clinical-sky-800 rounded transition-colors"
                        aria-label="Close assistant"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>
            </div>

            {!isMinimized && (
                <>
                    {/* Messages */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-clinical-slate-50">
                        {messages.map((message) => (
                            <div
                                key={message.id}
                                className={cn(
                                    'flex gap-3',
                                    message.role === 'user' ? 'flex-row-reverse' : 'flex-row'
                                )}
                            >
                                {/* Avatar */}
                                <div
                                    className={cn(
                                        'h-8 w-8 rounded-full flex items-center justify-center flex-shrink-0',
                                        message.role === 'assistant'
                                            ? 'bg-clinical-sky-600 text-white'
                                            : 'bg-clinical-slate-600 text-white'
                                    )}
                                >
                                    {message.role === 'assistant' ? (
                                        <Bot className="h-4 w-4" />
                                    ) : (
                                        <User className="h-4 w-4" />
                                    )}
                                </div>

                                {/* Message Content */}
                                <div
                                    className={cn(
                                        'max-w-[75%] rounded-lg px-4 py-3 shadow-sm',
                                        message.role === 'assistant'
                                            ? 'bg-white text-clinical-slate-700'
                                            : 'bg-clinical-sky-600 text-white'
                                    )}
                                >
                                    <p className="text-sm whitespace-pre-line">{message.content}</p>
                                    <span className="text-xs opacity-70 mt-1 block">
                                        {message.timestamp.toLocaleTimeString([], {
                                            hour: '2-digit',
                                            minute: '2-digit',
                                        })}
                                    </span>
                                </div>
                            </div>
                        ))}

                        {/* Loading Indicator */}
                        {isLoading && (
                            <div className="flex gap-3">
                                <div className="h-8 w-8 rounded-full bg-clinical-sky-600 text-white flex items-center justify-center">
                                    <Bot className="h-4 w-4" />
                                </div>
                                <div className="bg-white rounded-lg px-4 py-3 shadow-sm">
                                    <Loader2 className="h-5 w-5 animate-spin text-clinical-sky-600" />
                                </div>
                            </div>
                        )}

                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input Area */}
                    <div className="border-t border-clinical-slate-200 p-4 bg-white rounded-b-lg">
                        <div className="flex gap-2">
                            <textarea
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyPress={handleKeyPress}
                                placeholder="Ask about diagnoses, medications, ICD codes..."
                                className="flex-1 resize-none border border-clinical-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-clinical-sky-500 focus:border-transparent"
                                rows={2}
                                disabled={isLoading}
                            />
                            <button
                                onClick={handleSendMessage}
                                disabled={!input.trim() || isLoading}
                                className="px-4 py-2 bg-clinical-sky-600 text-white rounded-md hover:bg-clinical-sky-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                aria-label="Send message"
                            >
                                <Send className="h-5 w-5" />
                            </button>
                        </div>
                        <p className="text-xs text-clinical-slate-500 mt-2">
                            Press Enter to send, Shift+Enter for new line
                        </p>
                    </div>
                </>
            )}
        </div>
    );
};
