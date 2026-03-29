import { AIServiceConfig, defaultAIConfig } from './aiConfig';

export interface ConversationMessage {
    role: 'user' | 'assistant';
    content: string;
}

/**
 * Send message to AI backend
 * Supports multiple providers: OpenAI, custom backend, or mock
 */
export async function sendMessageToAI(
    messages: ConversationMessage[],
    config: AIServiceConfig = defaultAIConfig
): Promise<string> {
    try {
        switch (config.provider) {
            case 'openai':
                return await sendToOpenAI(messages, config.apiKey);

            case 'backend':
                return await sendToBackend(messages, config.backendUrl);

            case 'mock':
            default:
                return await sendToMock(messages);
        }
    } catch (error) {
        console.error('AI Service Error:', error);
        throw new Error('Failed to get AI response. Please try again.');
    }
}

/**
 * OpenAI Integration
 * NOTE: Not HIPAA compliant - use custom backend for production
 */
async function sendToOpenAI(
    messages: ConversationMessage[],
    apiKey?: string
): Promise<string> {
    if (!apiKey) {
        throw new Error('OpenAI API key not configured');
    }

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
            model: 'gpt-4-turbo-preview',
            messages: [
                {
                    role: 'system',
                    content: `You are a medical AI assistant in a hospital management system. 
You help doctors and nurses with:
- ICD-10 code lookup and medical coding
- Medication information and drug interactions
- Clinical decision support
- Medical terminology and definitions
- Vital signs interpretation
- Lab result interpretation (general guidance only)

Guidelines:
- Provide accurate, evidence-based medical information
- When uncertain, recommend consulting official medical resources
- Never provide definitive diagnoses - always defer to licensed physicians
- For emergencies, always recommend immediate medical attention
- Cite sources when possible
- Use clear, professional medical language

Remember: You are a support tool, not a replacement for medical judgment.`,
                },
                ...messages,
            ],
            temperature: 0.7,
            max_tokens: 500,
        }),
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'OpenAI API error');
    }

    const data = await response.json();
    return data.choices[0]?.message?.content || 'No response from AI';
}

/**
 * Custom Backend Integration
 * Recommended for production (HIPAA compliance, audit logging, rate limiting)
 */
async function sendToBackend(
    messages: ConversationMessage[],
    backendUrl?: string
): Promise<string> {
    const url = backendUrl || '/api/ai/chat';
    const token = localStorage.getItem('token');

    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': token ? `Bearer ${token}` : '',
        },
        body: JSON.stringify({ messages }),
    });

    if (!response.ok) {
        if (response.status === 401) {
            throw new Error('Authentication required');
        }
        if (response.status === 429) {
            throw new Error('Rate limit exceeded. Please wait a moment.');
        }
        throw new Error('Backend API error');
    }

    const data = await response.json();
    return data.message || data.response || 'No response from backend';
}

/**
 * Mock AI Responses (for development/demo)
 */
async function sendToMock(
    messages: ConversationMessage[]
): Promise<string> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    const lastMessage = messages[messages.length - 1];
    if (!lastMessage || lastMessage.role !== 'user') {
        return 'I apologize, but I didn\'t receive a valid message.';
    }

    return getSimulatedResponse(lastMessage.content);
}

/**
 * Simulated AI responses for demo purposes
 */
function getSimulatedResponse(userInput: string): string {
    const lowerInput = userInput.toLowerCase();

    // ICD-10 code lookup
    if (lowerInput.includes('icd') || lowerInput.includes('code')) {
        return `📋 **ICD-10 Code Lookup**

Here are some common codes:

**Diabetes:**
• E11.9 - Type 2 diabetes without complications
• E10.9 - Type 1 diabetes without complications
• E11.65 - Type 2 diabetes with hyperglycemia

**Hypertension:**
• I10 - Essential (primary) hypertension
• I11.9 - Hypertensive heart disease without heart failure
• I12.9 - Hypertensive chronic kidney disease

**Respiratory:**
• J44.9 - COPD, unspecified
• J45.909 - Unspecified asthma, uncomplicated
• J18.9 - Pneumonia, unspecified organism

Which specific condition are you looking for?`;
    }

    // Medication information
    if (lowerInput.includes('medication') || lowerInput.includes('drug') || lowerInput.includes('metformin') || lowerInput.includes('lisinopril')) {
        return `💊 **Medication Information**

I can help with:

**Common Queries:**
• Drug interactions and contraindications
• Dosage recommendations (adults/pediatric)
• Side effects and adverse reactions
• Renal/hepatic dosing adjustments
• Pregnancy/lactation categories

**Example: Metformin**
• Class: Biguanide (antidiabetic)
• Dosage: Start 500mg BID, max 2000mg/day
• Contraindications: eGFR <30, contrast studies
• Side effects: GI upset, lactic acidosis (rare)

Which medication would you like information about?`;
    }

    // Vital signs
    if (lowerInput.includes('vital') || lowerInput.includes('blood pressure') || lowerInput.includes('bp')) {
        return `📊 **Normal Vital Sign Ranges (Adults)**

**Blood Pressure:**
• Normal: <120/<80 mmHg
• Elevated: 120-129/<80 mmHg
• Stage 1 HTN: 130-139/80-89 mmHg
• Stage 2 HTN: ≥140/≥90 mmHg
• Hypertensive Crisis: >180/>120 mmHg

**Heart Rate:**
• Normal: 60-100 bpm
• Bradycardia: <60 bpm
• Tachycardia: >100 bpm

**Respiratory Rate:**
• Normal: 12-20 breaths/min
• Tachypnea: >20 breaths/min

**Temperature:**
• Normal: 97.8-99.1°F (36.5-37.3°C)
• Fever: >100.4°F (38°C)

**SpO2:**
• Normal: 95-100%
• Hypoxemia: <90%

Would you like guidance on abnormal readings?`;
    }

    // Lab results
    if (lowerInput.includes('lab') || lowerInput.includes('hemoglobin') || lowerInput.includes('glucose')) {
        return `🔬 **Common Lab Value Ranges**

**Complete Blood Count (CBC):**
• Hemoglobin: 13.5-17.5 g/dL (M), 12-15.5 g/dL (F)
• WBC: 4,000-11,000/μL
• Platelets: 150,000-400,000/μL

**Basic Metabolic Panel (BMP):**
• Glucose: 70-100 mg/dL (fasting)
• Sodium: 135-145 mEq/L
• Potassium: 3.5-5.0 mEq/L
• Creatinine: 0.7-1.3 mg/dL

**Lipid Panel:**
• Total Cholesterol: <200 mg/dL
• LDL: <100 mg/dL (optimal)
• HDL: >40 mg/dL (M), >50 mg/dL (F)
• Triglycerides: <150 mg/dL

Which specific lab value are you interested in?`;
    }

    // Emergency
    if (lowerInput.includes('emergency') || lowerInput.includes('chest pain') || lowerInput.includes('stroke')) {
        return `🚨 **Emergency Response**

For life-threatening conditions:

**IMMEDIATE Actions:**
1. Call rapid response/code team
2. Assess ABCs (Airway, Breathing, Circulation)
3. Start appropriate protocol (ACLS, STEMI, stroke)
4. Document time of onset

**Common Emergencies:**
• **Chest Pain**: ECG within 10 min, troponin, consider STEMI protocol
• **Stroke**: CT head stat, NIH stroke scale, consider tPA (3-4.5hr window)
• **Respiratory Distress**: O2, ABG, CXR, consider intubation
• **Sepsis**: Lactate, blood cultures, broad-spectrum antibiotics within 1hr

**Always follow your hospital's emergency protocols and consult senior staff immediately.**`;
    }

    // Default response
    return `I understand you're asking about "${userInput}".

I'm a medical AI assistant. I can help with:

🏥 **Clinical Support:**
• ICD-10 code lookup
• Medication information
• Lab value interpretation
• Vital signs guidance

💊 **Drug Information:**
• Interactions and contraindications
• Dosing recommendations
• Side effects

📋 **Documentation Help:**
• Medical terminology
• Differential diagnoses
• Clinical guidelines

Could you please provide more specific details about what you need help with?

---
*Note: This is a demo with simulated responses. In production, this would connect to a real medical AI API (OpenAI GPT-4, Google Med-PaLM, etc.) for accurate, evidence-based answers.*`;
}

/**
 * Sanitize user input to remove PHI
 * Important for HIPAA compliance
 */
export function sanitizeUserInput(input: string): string {
    // Remove potential PHI patterns
    let sanitized = input;

    // Remove phone numbers (basic pattern)
    sanitized = sanitized.replace(/\b\d{3}[-.]?\d{3}[-.]?\d{4}\b/g, '[PHONE_REDACTED]');

    // Remove SSN-like patterns
    sanitized = sanitized.replace(/\b\d{3}-\d{2}-\d{4}\b/g, '[SSN_REDACTED]');

    // Remove email addresses
    sanitized = sanitized.replace(/\b[\w.-]+@[\w.-]+\.\w{2,}\b/g, '[EMAIL_REDACTED]');

    // Note: More sophisticated PHI detection would be needed in production
    // Consider using a dedicated PHI detection library

    return sanitized;
}
