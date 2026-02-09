import { cn } from "@/lib/utils";

interface ConfidenceIndicatorProps {
    score: number; // 0 to 1
    className?: string;
}

export function ConfidenceIndicator({ score, className }: ConfidenceIndicatorProps) {
    const percentage = Math.round(score * 100);
    const colorClass = percentage > 80 ? "bg-green-500" : percentage > 50 ? "bg-yellow-500" : "bg-red-500";

    return (
        <div className={cn("space-y-1", className)}>
            <div className="flex justify-between text-xs font-medium text-muted-foreground">
                <span>AI Confidence</span>
                <span>{percentage}%</span>
            </div>
            <div className="h-2 w-full rounded-full bg-secondary overflow-hidden">
                <div
                    className={cn("h-full transition-all duration-500 ease-out", colorClass)}
                    style={{ width: `${percentage}%` }}
                />
            </div>
        </div>
    );
}
