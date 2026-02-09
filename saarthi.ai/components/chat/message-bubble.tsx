import { cn } from "@/lib/utils";
import { User, Bot } from "lucide-react";

export interface Message {
    id: string;
    role: "user" | "assistant";
    content: string;
}

interface MessageBubbleProps {
    message: Message;
}

export function MessageBubble({ message }: MessageBubbleProps) {
    const isUser = message.role === "user";

    return (
        <div className={cn("flex w-full gap-3 py-4", isUser ? "flex-row-reverse" : "flex-row")}>
            <div className={cn(
                "flex h-8 w-8 shrink-0 select-none items-center justify-center rounded-full border shadow",
                isUser ? "bg-primary text-primary-foreground" : "bg-background"
            )}>
                {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
            </div>
            <div className={cn(
                "relative max-w-[80%] rounded-lg px-4 py-3 text-sm shadow-sm",
                isUser
                    ? "bg-primary text-primary-foreground rounded-tr-none"
                    : "bg-muted text-foreground rounded-tl-none border"
            )}>
                <p className="whitespace-pre-wrap leading-relaxed">
                    {message.content}
                </p>
            </div>
        </div>
    );
}
