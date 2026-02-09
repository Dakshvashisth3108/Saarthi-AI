import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { CheckCircle2, Circle } from "lucide-react";
import { cn } from "@/lib/utils";

export interface Step {
    id: string;
    label: string;
    status: "completed" | "current" | "pending";
}

interface StepProgressProps {
    steps: Step[];
    className?: string;
}

export function StepProgress({ steps, className }: StepProgressProps) {
    return (
        <Card className={cn("border-none shadow-none bg-transparent", className)}>
            <CardHeader className="px-0 pb-4 pt-0">
                <CardTitle className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                    Progress
                </CardTitle>
            </CardHeader>
            <CardContent className="px-0 space-y-4">
                {steps.map((step, index) => (
                    <div key={step.id} className="flex items-start gap-3">
                        <div className="flex flex-col items-center">
                            <div className={cn(
                                "flex items-center justify-center w-6 h-6 rounded-full border text-xs font-medium",
                                step.status === "completed" ? "bg-primary border-primary text-primary-foreground" :
                                    step.status === "current" ? "border-primary text-primary ring-2 ring-primary/20" :
                                        "border-muted-foreground/30 text-muted-foreground"
                            )}>
                                {step.status === "completed" ? <CheckCircle2 className="w-4 h-4" /> : index + 1}
                            </div>
                            {index < steps.length - 1 && (
                                <div className={cn(
                                    "w-px h-6 my-1",
                                    step.status === "completed" ? "bg-primary" : "bg-muted-foreground/20"
                                )} />
                            )}
                        </div>
                        <span className={cn(
                            "text-sm font-medium pt-0.5",
                            step.status === "current" ? "text-foreground" :
                                step.status === "completed" ? "text-muted-foreground" : "text-muted-foreground/60"
                        )}>
                            {step.label}
                        </span>
                    </div>
                ))}
            </CardContent>
        </Card>
    );
}
