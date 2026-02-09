export interface ValidationResult {
    riskLevel: "low" | "medium" | "high";
    errors: string[];
    warnings: string[];
    confidenceScore: number;
}

export interface TaxFormData {
    pan?: string;
    aadhaar?: string;
    grossSalary?: number;
    deductions80C?: number;
    tdsDeducted?: number;
    financialYear?: string;
}

export function validateTaxData(data: TaxFormData): ValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];
    let riskLevel: "low" | "medium" | "high" = "low";
    let confidenceScore = 1.0;

    // Validate PAN
    if (data.pan) {
        const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
        if (!panRegex.test(data.pan)) {
            errors.push("Invalid PAN format. Must be 5 letters, 4 numbers, 1 letter.");
            riskLevel = "high";
            confidenceScore -= 0.2;
        }
    } else {
        warnings.push("PAN is missing.");
        confidenceScore -= 0.1;
    }

    // Validate Aadhaar (Simulated masked check)
    if (data.aadhaar) {
        // Check if it looks like a valid format (12 digits or masked)
        const aadhaarClean = data.aadhaar.replace(/\s/g, '');
        if (aadhaarClean.length !== 12 && !aadhaarClean.includes('X')) {
            warnings.push("Aadhaar format seems unusual.");
            confidenceScore -= 0.05;
        }
    }

    // Logical Inconsistencies
    if (data.grossSalary !== undefined && data.deductions80C !== undefined) {
        if (data.deductions80C > data.grossSalary) {
            errors.push("Deductions cannot exceed Gross Salary.");
            riskLevel = "high";
            confidenceScore -= 0.3;
        }
    }

    if (data.deductions80C !== undefined && data.deductions80C > 150000) {
        warnings.push("80C Deductions exceed the standard limit of ₹1.5 Lakh. Please verify.");
        if (riskLevel !== "high") riskLevel = "medium";
    }

    // Financial Year Check
    if (data.financialYear) {
        const currentYear = new Date().getFullYear();
        // Simple check to see if it looks like a year range
        if (!data.financialYear.includes("-")) {
            warnings.push("Financial Year format should be YYYY-YY.");
        }
    }

    // Overall Adjustments
    if (errors.length > 0) {
        riskLevel = "high";
        confidenceScore = Math.min(confidenceScore, 0.6); // Cap confidence on error
    } else if (warnings.length > 2) {
        if (riskLevel !== "high") riskLevel = "medium";
        confidenceScore = Math.min(confidenceScore, 0.8);
    }

    return {
        riskLevel,
        errors,
        warnings,
        confidenceScore: Math.max(0, parseFloat(confidenceScore.toFixed(2)))
    };
}

export function calculateEstimatedTax(data: TaxFormData): number {
    if (!data.grossSalary) return 0;

    // Very simplified old regime calculation for demo
    let taxableIncome = data.grossSalary;
    if (data.deductions80C) taxableIncome -= Math.min(data.deductions80C, 150000);

    // Standard deduction
    taxableIncome -= 50000;

    if (taxableIncome <= 500000) return 0;

    let tax = 0;
    if (taxableIncome > 1000000) {
        tax += (taxableIncome - 1000000) * 0.30;
        tax += 500000 * 0.20;
        tax += 250000 * 0.05;
    } else if (taxableIncome > 500000) {
        tax += (taxableIncome - 500000) * 0.20;
        tax += 250000 * 0.05;
    }

    return tax;
}
