export interface ParsedDocument {
    type: "form16" | "pan" | "aadhaar" | "unknown";
    data: Record<string, any>;
    confidence: number;
}

export async function parseDocument(file: File): Promise<ParsedDocument> {
    // Simulate processing delay
    await new Promise((resolve) => setTimeout(resolve, 1500));

    const fileName = file.name.toLowerCase();

    if (fileName.includes("form16") || fileName.includes("form-16")) {
        return {
            type: "form16",
            data: {
                employerName: "Tech Solutions Pvt Ltd",
                employerPAN: "ABCDE1234F",
                employeePAN: "ABCDE1234F", // Deliberately valid format for demo
                grossSalary: 1200000,
                deductions80C: 150000,
                tdsDeducted: 150000,
                assessmentYear: "2024-25"
            },
            confidence: 0.98
        };
    }

    if (fileName.includes("pan")) {
        return {
            type: "pan",
            data: {
                panNumber: "ABCDE1234F",
                name: "Arjun Kumar",
                dob: "15/08/1990"
            },
            confidence: 0.99
        };
    }

    if (fileName.includes("aadhaar")) {
        return {
            type: "aadhaar",
            data: {
                aadhaarNumber: "XXXX XXXX 1234",
                name: "Arjun Kumar",
                address: "123, Gandhi Road, New Delhi"
            },
            confidence: 0.95
        };
    }

    return {
        type: "unknown",
        data: {},
        confidence: 0.1
    };
}
