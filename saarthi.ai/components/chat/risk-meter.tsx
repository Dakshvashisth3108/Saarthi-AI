import { cva, type VariantProps } from "class-variance-authority";
import { AlertTriangle, CheckCircle, Info } from "lucide-react";
import { cn } from "@/lib/utils";

const riskVariants = cva(
    "inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wider",
    {
        variants: {
            level: {
                low: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
                medium: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
                high: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
            },
        },
        defaultVariants: {
            level: "low",
        },
    }
);

interface RiskMeterProps extends VariantProps<typeof riskVariants> {
    className?: string;
}

export function RiskMeter({ level = "low", className }: RiskMeterProps) {
    const Icon = level === "high" ? AlertTriangle : level === "medium" ? Info : CheckCircle;

    return (
        <div className="space-y-1">
            <span className="text-xs font-medium text-muted-foreground uppercase">Risk Assessment</span>
            <div className={cn("flex items-center", className)}>
                <span className={cn(riskVariants({ level }))}>
                    <Icon className="w-3 h-3" />
                    {level} Risk
                </span>
            </div>
        </div>
    );
}
