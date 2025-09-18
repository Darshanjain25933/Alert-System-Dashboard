import { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from '@google/genai';

/**
 * A custom hook to interact with the Google Gemini API.
 * It encapsulates the API client initialization, handles loading and error states,
 * and provides a function to generate content.
 *
 * @returns An object containing:
 * - `generateResponse`: An async function to send a prompt and get a response.
 * - `isLoading`: A boolean indicating if a request is in progress.
 * - `error`: A string containing an error message if a request fails, otherwise null.
 */
export const useGemini = () => {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const ai = useRef<GoogleGenAI | null>(null);

    useEffect(() => {
        if (typeof process !== 'undefined' && process.env && process.env.API_KEY) {
            ai.current = new GoogleGenAI({ apiKey: process.env.API_KEY });
        } else {
            setError('API key is not configured.');
        }
    }, []);

    const generateResponse = async (prompt: string): Promise<string | null> => {
        if (!ai.current) {
            setError('AI client is not initialized.');
            return null;
        }

        setIsLoading(true);
        setError(null);

        try {
            const response = await ai.current.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: prompt,
            });
            return response.text;
        } catch (e) {
            const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
            console.error('Gemini API error:', errorMessage);
            setError(`Error generating response: ${errorMessage}`);
            return null;
        } finally {
            setIsLoading(false);
        }
    };

    return { generateResponse, isLoading, error };
};
