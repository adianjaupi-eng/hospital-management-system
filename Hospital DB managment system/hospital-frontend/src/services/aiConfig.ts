/**
 * AI Service Configuration
 * 
 * Supports multiple AI providers:
 * - 'openai': Direct OpenAI API (requires API key, not HIPAA compliant)
 * - 'backend': Custom backend API (recommended for production/HIPAA compliance)
 * - 'mock': Simulated responses for development
 */

export type AIProvider = 'openai' | 'backend' | 'mock';

export interface AIServiceConfig {
    provider: AIProvider;
    apiKey?: string; // For OpenAI
    backendUrl?: string; // For custom backend
}

// Default configuration (from environment variables)
export const defaultAIConfig: AIServiceConfig = {
    provider: (import.meta.env.VITE_AI_PROVIDER as AIProvider) || 'mock',
    apiKey: import.meta.env.VITE_OPENAI_API_KEY,
    backendUrl: import.meta.env.VITE_AI_BACKEND_URL || '/api/ai',
};
