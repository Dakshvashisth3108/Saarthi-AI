"use client";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle, AlertTriangle, CheckCircle2 } from "lucide-react";
import { TaxFormData } from "@/lib/validationEngine";

interface SummaryPreviewProps {
    data: TaxFormData;
    validation: {
        riskLevel: "low" | "medium" | "high";
        errors: string[];
        warnings: string[];
        confidenceScore: number;
        estimatedTax: number;
    };
}

export function SummaryPreview({ data, validation }: SummaryPreviewProps) {
    const { riskLevel, errors, warnings, confidenceScore, estimatedTax } = validation;

    return (
        <div className="space-y-6">
            <div className="grid gap-4 md:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Risk Level</CardTitle>
                        {riskLevel === "low" ? <CheckCircle2 className="h-4 w-4 text-green-500" /> :
                            riskLevel === "medium" ? <AlertTriangle className="h-4 w-4 text-yellow-500" /> :
                                <AlertCircle className="h-4 w-4 text-red-500" />}
                    </CardHeader>
                    <CardContent>
                        <div className={`text-2xl font-bold capitalize ${riskLevel === "low" ? "text-green-600" :
                                riskLevel === "medium" ? "text-yellow-600" : "text-red-600"
                            }`}>
                            {riskLevel}
                        </div>
                        <p className="text-xs text-muted-foreground">Based on validation checks</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Data Confidence</CardTitle>
                        <div className="text-xs font-bold text-muted-foreground">{(confidenceScore * 100).toFixed(0)}%</div>
                    </CardHeader>
                    <CardContent>
                        <div className="h-2 w-full rounded-full bg-secondary overflow-hidden mt-2">
                            <div
                                className={`h-full transition-all duration-500 ease-out ${confidenceScore > 0.8 ? "bg-green-500" : confidenceScore > 0.5 ? "bg-yellow-500" : "bg-red-500"
                                    }`}
                                style={{ width: `${confidenceScore * 100}%` }}
                            />
                        </div>
                        <p className="text-xs text-muted-foreground mt-2">Accuracy of extracted data</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Est. Tax Liability</CardTitle>
                        <span className="text-xs text-muted-foreground">Old Regime</span>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">₹{estimatedTax.toLocaleString('en-IN')}</div>
                        <p className="text-xs text-muted-foreground">+ Cess applicable</p>
                    </CardContent>
                </Card>
            </div>

            {(errors.length > 0 || warnings.length > 0) && (
                <Alert variant={errors.length > 0 ? "destructive" : "default"} className={errors.length > 0 ? "" : "border-yellow-200 bg-yellow-50 dark:bg-yellow-900/10"}>
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Attention Required</AlertTitle>
                    <AlertDescription>
                        <ul className="list-disc pl-4 space-y-1 mt-2 text-sm">
                            {errors.map((err, i) => <li key={`err-${i}`} className="font-medium text-destructive">{err}</li>)}
                            {warnings.map((warn, i) => <li key={`warn-${i}`} className="text-yellow-700 dark:text-yellow-400">{warn}</li>)}
                        </ul>
                    </AlertDescription>
                </Alert>
            )}

            <Card>
                <CardHeader>
                    <CardTitle>Captured Information</CardTitle>
                </CardHeader>
                <CardContent>
                    {/* Table component directly inline or imported */}
                    <div className="rounded-md border">
                        <table className="w-full text-sm">
                            <tbody className="divide-y">
                                <tr className="bg-muted/50">
                                    <td className="p-3 font-medium">PAN</td>
                                    <td className="p-3 font-mono">{data.pan || "-"}</td>
                                </tr>
                                <tr>
                                    <td className="p-3 font-medium">Aadhaar</td>
                                    <td className="p-3 font-mono">{data.aadhaar || "-"}</td>
                                </tr>
                                <tr className="bg-muted/50">
                                    <td className="p-3 font-medium">Gross Salary</td>
                                    <td className="p-3">₹{data.grossSalary?.toLocaleString() || "0"}</td>
                                </tr>
                                <tr>
                                    <td className="p-3 font-medium">80C Deductions</td>
                                    <td className="p-3">₹{data.deductions80C?.toLocaleString() || "0"}</td>
                                </tr>
                                <tr className="bg-muted/50">
                                    <td className="p-3 font-medium">TDS Deducted</td>
                                    <td className="p-3">₹{data.tdsDeducted?.toLocaleString() || "0"}</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
