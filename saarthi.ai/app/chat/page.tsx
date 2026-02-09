"use client";

import { useState, useRef, useEffect } from "react";
import { Message, MessageBubble } from "@/components/chat/message-bubble";
import { VoiceInputButton } from "@/components/chat/voice-input";
import { RiskMeter } from "@/components/chat/risk-meter";
import { ConfidenceIndicator } from "@/components/chat/confidence-indicator";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Loader2, Plus, Send, Settings, User, FileCheck, Check } from "lucide-react";
import { StepProgress as ProgressStepper, Step } from "@/components/chat/step-progress";
import { DocumentUploader } from "@/components/chat/document-uploader";
import { SummaryPreview } from "@/components/chat/summary-preview";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { validateTaxData, calculateEstimatedTax, TaxFormData, ValidationResult } from "@/lib/validationEngine";
import { ParsedDocument } from "@/lib/mockDocumentParser";

export default function ChatPage() {
    const [messages, setMessages] = useState<Message[]>([
        {
            id: "welcome",
            role: "assistant",
            content: "Namaste! I am Saarthi AI. I can help you file your income tax returns or guide you through government forms. How can I assist you today?"
        }
    ]);
    const [input, setInput] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [riskLevel, setRiskLevel] = useState<"low" | "medium" | "high">("low");
    const [confidence, setConfidence] = useState(0.95);
    const scrollRef = useRef<HTMLDivElement>(null);

    // State for tax data context
    const [taxData, setTaxData] = useState<TaxFormData>({});
    const [validationResult, setValidationResult] = useState<ValidationResult>({
        riskLevel: "low",
        errors: [],
        warnings: [],
        confidenceScore: 0.95
    });
    const [openUpload, setOpenUpload] = useState(false);

    // Auto-scroll to bottom of chat
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    // Re-validate whenever taxData changes
    useEffect(() => {
        const result = validateTaxData(taxData);
        setValidationResult(result);
        setRiskLevel(result.riskLevel);
        setConfidence(result.confidenceScore);
    }, [taxData]);

    const handleSend = async () => {
        if (!input.trim()) return;

        const userMessage: Message = {
            id: Date.now().toString(),
            role: "user",
            content: input,
        };

        setMessages((prev) => [...prev, userMessage]);
        setInput("");
        setIsLoading(true);

        try {
            const response = await fetch("/api/gemini", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    message: userMessage.content,
                    previousMessages: messages
                }),
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.details || errorData.error || `Server Error: ${response.status}`);
            }

            const data = await response.json();

            const botMessage: Message = {
                id: (Date.now() + 1).toString(),
                role: "assistant",
                content: data.response,
            };

            setMessages((prev) => [...prev, botMessage]);

            // We keep the local validation result as primary source of truth for Risk/Confidence 
            // unless the model flags something specific that our rules missed.
            if (data.riskLevel === "high") setRiskLevel("high");

        } catch (error: any) {
            console.error("Error sending message:", error);
            setMessages((prev) => [
                ...prev,
                {
                    id: Date.now().toString(),
                    role: "assistant",
                    content: `I'm having trouble connecting. \n\n**Debug Info:** ${error.message || "Unknown error"}`,
                },
            ]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleVoiceInput = (transcript: string) => {
        setInput(transcript);
    };

    const handleDocumentParsed = (fileName: string, parsed: ParsedDocument) => {
        setOpenUpload(false);

        let newMessageContent = `I've uploaded ${fileName}. `;
        const newData: TaxFormData = { ...taxData };

        if (parsed.type === "form16") {
            newMessageContent += "It looks like a Form 16. I've extracted salary and tax details.";
            newData.grossSalary = parsed.data.grossSalary;
            newData.deductions80C = parsed.data.deductions80C;
            newData.tdsDeducted = parsed.data.tdsDeducted;
            newData.pan = parsed.data.employeePAN; // Assuming we trust Form 16
        } else if (parsed.type === "pan") {
            newMessageContent += "It's a PAN card. I've noted your PAN number.";
            newData.pan = parsed.data.panNumber;
        } else if (parsed.type === "aadhaar") {
            newMessageContent += "It's an Aadhaar card.";
            newData.aadhaar = parsed.data.aadhaarNumber;
        } else {
            newMessageContent += "I couldn't quite identify the document type, but I'll do my best.";
        }

        setTaxData(newData);

        // Simulate user telling the bot about the upload
        const systemMsg: Message = {
            id: Date.now().toString(),
            role: "assistant",
            content: newMessageContent
        };
        setMessages(prev => [...prev, systemMsg]);
    };

    const steps: Step[] = [
        {
            id: "1",
            label: "Initial Query",
            status: messages.length > 2 ? "completed" : "current"
        },
        {
            id: "2",
            label: "Information Gathering",
            status: (taxData.pan || taxData.grossSalary) ? "completed" : messages.length > 5 ? "current" : "pending"
        },
        {
            id: "3",
            label: "Validation",
            status: (validationResult.errors.length === 0 && (taxData.pan && taxData.grossSalary)) ? "completed" : (taxData.pan || taxData.grossSalary) ? "current" : "pending"
        },
        {
            id: "4",
            label: "Review & Summary",
            status: validationResult.riskLevel === "low" && confidence > 0.9 && (validationResult.errors.length === 0 && (taxData.pan && taxData.grossSalary)) ? "current" : "pending"
        },
    ];

    return (
        <div className="flex h-[calc(100vh-4rem)] bg-muted/10 overflow-hidden">
            {/* Left Panel: Progress & Context */}
            <aside className="hidden w-64 border-r bg-background p-6 md:flex flex-col gap-6">
                <div className="space-y-4">
                    <div className="flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
                            <User className="h-4 w-4 text-primary" />
                        </div>
                        <div className="font-semibold">Your Session</div>
                    </div>
                    <ProgressStepper steps={steps} />
                </div>

                {/* Action Buttons */}
                <div className="mt-auto space-y-2">
                    <Dialog>
                        <DialogTrigger asChild>
                            <Button variant="outline" className="w-full justify-start text-xs">
                                <FileCheck className="mr-2 h-4 w-4" />
                                View Live Summary
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
                            <DialogHeader>
                                <DialogTitle>Tax Filing Summary</DialogTitle>
                            </DialogHeader>
                            <SummaryPreview
                                data={taxData}
                                validation={{
                                    ...validationResult,
                                    estimatedTax: calculateEstimatedTax(taxData)
                                }}
                            />
                        </DialogContent>
                    </Dialog>
                </div>
            </aside>

            {/* Center Panel: Chat Interface */}
            <main className="flex flex-1 flex-col overflow-hidden relative">
                <header className="flex h-14 items-center justify-between border-b bg-background px-6">
                    <h2 className="font-semibold">Chat Assistant</h2>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        {/* Mobile only risk indicator could go here */}
                    </div>
                </header>

                <ScrollArea className="flex-1 p-4 md:p-6 min-h-0" ref={scrollRef}>
                    <div className="mx-auto max-w-3xl space-y-6 pb-4">
                        {messages.map((msg) => (
                            <MessageBubble key={msg.id} message={msg} />
                        ))}
                        {isLoading && (
                            <div className="flex w-full gap-3 py-4 flex-row">
                                <div className="flex h-8 w-8 shrink-0 select-none items-center justify-center rounded-full border shadow bg-background">
                                    <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                                </div>
                                <div className="relative rounded-lg px-4 py-3 text-sm shadow-sm bg-muted text-foreground rounded-tl-none border">
                                    <p className="text-muted-foreground italic">Thinking...</p>
                                </div>
                            </div>
                        )}
                    </div>
                </ScrollArea>

                <div className="border-t bg-background p-4">
                    <div className="mx-auto max-w-3xl flex gap-3 items-end">
                        <Dialog open={openUpload} onOpenChange={setOpenUpload}>
                            <DialogTrigger asChild>
                                <Button
                                    variant="outline"
                                    size="icon"
                                    className="rounded-full shrink-0"
                                    title="Upload Document"
                                >
                                    <Plus className="h-4 w-4" />
                                    <span className="sr-only">Upload</span>
                                </Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>Upload Document</DialogTitle>
                                </DialogHeader>
                                <DocumentUploader onDataParsed={handleDocumentParsed} />
                            </DialogContent>
                        </Dialog>

                        <div className="relative flex-1">
                            <Input
                                placeholder="Type your message..."
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
                                className="pr-12 py-6 rounded-full shadow-sm"
                                disabled={isLoading}
                            />
                            <div className="absolute right-2 top-1.5">
                                <VoiceInputButton onTranscript={handleVoiceInput} disabled={isLoading} />
                            </div>
                        </div>

                        <Button
                            onClick={handleSend}
                            disabled={isLoading || !input.trim()}
                            className="rounded-full h-12 w-12 shrink-0 p-0 shadow-md"
                        >
                            <Send className="h-5 w-5 ml-0.5" />
                            <span className="sr-only">Send</span>
                        </Button>
                    </div>
                    <div className="mt-2 text-center text-xs text-muted-foreground">
                        Saarthi AI can make mistakes. Please verify important information.
                    </div>
                </div>
            </main>

            {/* Right Panel: Analysis & Checklist */}
            <aside className="hidden w-72 border-l bg-background p-6 lg:block space-y-6">
                <RiskMeter level={riskLevel} />

                <Card className="shadow-none border bg-muted/20">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium">Validation Status</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <ConfidenceIndicator score={confidence} />

                        <div className="space-y-2 pt-2">
                            <h4 className="text-xs font-semibold text-muted-foreground uppercase">Required Documents</h4>
                            <ul className="text-sm space-y-2">
                                <li className="flex items-center gap-2 text-muted-foreground">
                                    {taxData.pan ? <Check className="h-3 w-3 text-green-500" /> : <div className="h-1.5 w-1.5 rounded-full bg-muted-foreground/50" />}
                                    <span className={taxData.pan ? "text-foreground font-medium" : ""}>PAN Card</span>
                                </li>
                                <li className="flex items-center gap-2 text-muted-foreground">
                                    {taxData.grossSalary ? <Check className="h-3 w-3 text-green-500" /> : <div className="h-1.5 w-1.5 rounded-full bg-muted-foreground/50" />}
                                    <span className={taxData.grossSalary ? "text-foreground font-medium" : ""}>Form 16</span>
                                </li>
                                <li className="flex items-center gap-2 text-muted-foreground">
                                    <div className="h-1.5 w-1.5 rounded-full bg-muted-foreground/50" />
                                    Bank Statements
                                </li>
                            </ul>
                        </div>

                        {validationResult.errors.length > 0 && (
                            <div className="pt-2">
                                <h4 className="text-xs font-semibold text-red-500 uppercase mb-1">Errors</h4>
                                <p className="text-xs text-red-600 line-clamp-3">
                                    {validationResult.errors[0]}
                                </p>
                            </div>
                        )}
                    </CardContent>
                </Card>

                <div className="rounded-lg bg-blue-50 p-3 text-xs text-blue-700 dark:bg-blue-900/20 dark:text-blue-300">
                    <strong>Tip:</strong> Uploading Form 16 auto-fills most details for you.
                </div>
            </aside>
        </div>
    );
}
