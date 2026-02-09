import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = process.env.GEMINI_API_KEY;

export async function POST(req: NextRequest) {
    try {
        if (!API_KEY || API_KEY.trim() === "") {
            // DEMO MODE: Fallback if no API key is set
            console.warn("GEMINI_API_KEY missing or empty. Running in DEMO MODE.");
            await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate latency

            return NextResponse.json({
                response: "⚠️ **Demo Mode Active**\n\nI am currently running in simulation mode because the `GEMINI_API_KEY` is not configured.\n\nTo enable real AI responses:\n1. Get a key from [Google AI Studio](https://aistudio.google.com/)\n2. Add it to `.env.local`\n3. Restart the server.\n\n*For now, I can still demonstrate the UI interactions!*",
                riskLevel: "low",
                confidenceScore: 0.85
            });
        }

        const cleanKey = API_KEY.trim();
        console.log(`GEMINI_API_KEY loaded (${cleanKey.length} chars). Processing request...`);

        const body = await req.json();
        const { message, previousMessages = [] } = body;

        if (!message) {
            return NextResponse.json(
                { error: "Message is required." },
                { status: 400 }
            );
        }

        const genAI = new GoogleGenerativeAI(cleanKey);

        // Auto-discovery: Fetch available models for this key
        let targetModel = "gemini-1.5-flash"; // Default
        let availableModels: string[] = [];

        try {
            console.log("Discovering available models...");
            const modelsReq = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${cleanKey}`);

            if (modelsReq.ok) {
                const modelsData = await modelsReq.json();

                // Filter models that support generateContent
                if (modelsData.models) {
                    availableModels = modelsData.models
                        .filter((m: any) => m.supportedGenerationMethods && m.supportedGenerationMethods.includes("generateContent"))
                        .map((m: any) => m.name.replace("models/", ""));

                    console.log("Available models for this key:", availableModels);

                    // Prioritize flash or pro models
                    const preferred = availableModels.find((m: string) => m.includes("gemini-1.5-flash")) ||
                        availableModels.find((m: string) => m.includes("gemini-1.5-pro")) ||
                        availableModels.find((m: string) => m.includes("gemini-pro"));

                    if (preferred) {
                        targetModel = preferred;
                        console.log(`Auto-selected model: ${targetModel}`);
                    }
                }
            } else {
                console.warn(`Failed to list models: ${modelsReq.status} ${modelsReq.statusText}`);
                const errorBody = await modelsReq.text();
                console.warn(`Discovery error body: ${errorBody}`);
            }
        } catch (e) {
            console.warn("Model discovery failed, falling back to default list.", e);
        }

        // Construct the context-aware prompt
        const systemPrompt = `
You are Saarthi AI, a friendly, warm, and supportive AI assistant helping users in India file income tax or fill government forms.
Your tone should be calm, patient, and clear. Act as a validation-first guide.
Always warn users about potential mistakes before they submit anything.
If the topic is tax-related, add a small disclaimer: "This is for guidance only, please consult a tax professional for complex cases."
Do not claim to offer legal or financial advice.
Detect the user's language from their message and respond in the same language (e.g., Hindi, English, Hinglish).
If you detect high risk in the user's query (e.g., trying to evade tax or illegal activity), flag it in your text clearly.

Current conversation context:
${previousMessages.map((m: any) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`).join('\n')}

User: ${message}
Assistant:`;

        // List of models to try (discovered first, then fallbacks)
        // We put the targetModel (auto-selected) first, then all available ones, then generic fallbacks
        const modelsToTry = [targetModel, ...availableModels, "gemini-1.5-flash", "gemini-pro", "gemini-1.0-pro"];
        // Remove duplicates
        const uniqueModels = Array.from(new Set(modelsToTry));

        let lastError = null;

        // Try to generate content with the first working model
        for (const modelName of uniqueModels) {
            try {
                console.log(`Trying model: ${modelName}...`);
                const model = genAI.getGenerativeModel({ model: modelName });

                const result = await model.generateContent(systemPrompt);
                const response = await result.response;
                const text = response.text();

                // If successful:
                const riskLevel = text.toLowerCase().includes("risk") || text.toLowerCase().includes("penalty") ? "medium" : "low";
                const confidenceScore = 0.95;

                return NextResponse.json({
                    response: text,
                    riskLevel,
                    confidenceScore,
                    modelUsed: modelName
                });

            } catch (error: any) {
                console.warn(`Model ${modelName} failed: ${error.message}`);
                lastError = error;
                // If it's a 404, try next model. If it's 400/403/500, might not help to switch, but let's try anyway.
                if (error.message.includes("404") || error.message.includes("not found")) {
                    continue;
                }
                // For other errors, maybe we should just fail? 
                // Let's be aggressive and try all models.
                continue;
            }
        }

        // If we reach here, all models failed
        console.error("All Gemini models failed. Last error:", lastError?.message);
        throw new Error(`Failed to connect. The API key appears valid but no models accepted the request. Last error: ${lastError?.message || "Unknown"}. Verify 'Generative Language API' is enabled in Google Cloud Console.`);

    } catch (error: any) {
        console.error("Gemini API Error:", error);
        return NextResponse.json(
            { error: "Internal Server Error", details: error.message },
            { status: 500 }
        );
    }
}
