"use client";

import { useState, useEffect } from "react";
import { Mic, MicOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface VoiceInputButtonProps {
    onTranscript: (text: string) => void;
    className?: string;
    disabled?: boolean;
}

export function VoiceInputButton({ onTranscript, className, disabled }: VoiceInputButtonProps) {
    const [isListening, setIsListening] = useState(false);
    const [recognition, setRecognition] = useState<any>(null);

    useEffect(() => {
        if (typeof window !== "undefined") {
            // @ts-ignore - SpeechRecognition types are not standard yet
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            if (SpeechRecognition) {
                const recognitionInstance = new SpeechRecognition();
                recognitionInstance.continuous = false;
                recognitionInstance.interimResults = false;
                recognitionInstance.lang = "en-IN"; // Default to Indian English, though users might speak Hindi

                recognitionInstance.onstart = () => setIsListening(true);
                recognitionInstance.onend = () => setIsListening(false);
                recognitionInstance.onresult = (event: any) => {
                    const transcript = event.results[0][0].transcript;
                    onTranscript(transcript);
                };

                setRecognition(recognitionInstance);
            }
        }
    }, [onTranscript]);

    const toggleListening = () => {
        if (!recognition) return;

        if (isListening) {
            recognition.stop();
        } else {
            try {
                recognition.start();
            } catch (e) {
                console.error("Speech recognition error:", e);
            }
        }
    };

    if (!recognition) return null;

    return (
        <Button
            variant="ghost"
            size="icon"
            className={cn(
                "rounded-full transition-colors",
                isListening ? "bg-red-100 text-red-600 hover:bg-red-200 animate-pulse" : "hover:bg-muted",
                className
            )}
            onClick={toggleListening}
            disabled={disabled}
            type="button"
        >
            {isListening ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
            <span className="sr-only">{isListening ? "Stop listening" : "Start listening"}</span>
        </Button>
    );
}
