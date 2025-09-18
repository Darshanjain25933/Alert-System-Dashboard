import React, { useState, useRef, useEffect } from 'react';
import { useAlertSystem } from '../../context/AlertContext';
import { useGemini } from '../../hooks/useGemini';
import { SparklesIcon, PaperAirplaneIcon } from '../icons/Icons';
import Modal from '../common/Modal';
import { parseMarkdown } from '../../utils/markdown';

interface Message {
    role: 'user' | 'model';
    content: string;
}

/**
 * An AI-powered chat assistant component that allows administrators
 * to ask natural language questions about the alert system's data.
 * It opens in a modal and uses the Gemini API to generate insights.
 */
const AIAssistant: React.FC = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const { alerts, users, teams, userAlertStates } = useAlertSystem();
    const { generateResponse, isLoading, error } = useGemini();
    const chatEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isLoading]);
    
    useEffect(() => {
        if (error) {
            setMessages(prev => [...prev, { role: 'model', content: `Sorry, an error occurred: ${error}` }]);
        }
    }, [error]);

    const handleSend = async () => {
        if (!input.trim() || isLoading) return;

        const userMessage: Message = { role: 'user', content: input };
        setMessages(prev => [...prev, userMessage]);
        setInput('');

        const context = {
            alerts,
            users,
            teams,
            userAlertStates
        };

        const systemInstruction = `You are an expert Alert System Analyst. Analyze the provided JSON data to answer the user's question. 
        The data contains 'alerts', 'users', 'teams', and 'userAlertStates'.
        - 'userAlertStates' links users to alerts and shows their status (Read, Unread), if they acknowledged it, etc.
        - Base your answers strictly on the data provided. Do not invent information.
        - Format your answers for clarity using markdown (e.g., lists, bold text).`;
        
        const prompt = `${systemInstruction}\n\nDATA:\n${JSON.stringify(context, null, 2)}\n\nQUESTION:\n${input}`;

        const responseText = await generateResponse(prompt);

        if (responseText) {
            setMessages(prev => [...prev, { role: 'model', content: responseText }]);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    return (
        <>
            <button
                onClick={() => setIsModalOpen(true)}
                className="fixed bottom-8 right-8 bg-indigo-600 text-white p-4 rounded-full shadow-lg hover:bg-indigo-700 transition-transform transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:focus:ring-offset-slate-900"
                aria-label="Open AI Assistant"
            >
                <SparklesIcon className="w-8 h-8" />
            </button>

            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="AI Assistant">
                <div className="flex flex-col h-[60vh]">
                    <div className="flex-grow overflow-y-auto pr-4 -mr-4 space-y-4">
                        {messages.map((msg, index) => (
                            <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-lg p-3 rounded-lg ${msg.role === 'user' ? 'bg-indigo-500 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-slate-100'}`}>
                                    <div className="prose prose-sm dark:prose-invert" dangerouslySetInnerHTML={{ __html: parseMarkdown(msg.content) }} />
                                </div>
                            </div>
                        ))}
                         {isLoading && (
                            <div className="flex justify-start">
                                <div className="max-w-lg p-3 rounded-lg bg-slate-200 dark:bg-slate-700">
                                    <div className="flex items-center space-x-2">
                                        <div className="w-2 h-2 bg-slate-500 rounded-full animate-pulse"></div>
                                        <div className="w-2 h-2 bg-slate-500 rounded-full animate-pulse [animation-delay:0.2s]"></div>
                                        <div className="w-2 h-2 bg-slate-500 rounded-full animate-pulse [animation-delay:0.4s]"></div>
                                    </div>
                                </div>
                            </div>
                        )}
                        <div ref={chatEndRef} />
                    </div>
                    <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700 flex items-center">
                        <textarea
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder="Ask about your alerts..."
                            rows={1}
                            className="flex-grow p-2 rounded-md border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm resize-none"
                            disabled={isLoading}
                        />
                        <button onClick={handleSend} disabled={isLoading || !input.trim()} className="ml-2 p-2 rounded-md bg-indigo-600 text-white hover:bg-indigo-700 disabled:bg-indigo-300 dark:disabled:bg-indigo-800 disabled:cursor-not-allowed transition-colors">
                            <PaperAirplaneIcon className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            </Modal>
        </>
    );
};

export default AIAssistant;
