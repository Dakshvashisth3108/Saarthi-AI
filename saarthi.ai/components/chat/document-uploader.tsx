"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { FileText, Upload, X } from "lucide-react";
import { parseDocument, ParsedDocument } from "@/lib/mockDocumentParser";

interface DocumentUploaderProps {
    onDataParsed: (fileName: string, data: ParsedDocument) => void;
    disabled?: boolean;
}

export function DocumentUploader({ onDataParsed, disabled }: DocumentUploaderProps) {
    const [isUploading, setIsUploading] = useState(false);
    const [dragActive, setDragActive] = useState(false);

    const handleFile = async (file: File) => {
        if (!file) return;
        setIsUploading(true);

        try {
            const parsedData = await parseDocument(file);
            onDataParsed(file.name, parsedData);
        } catch (error) {
            console.error("Upload failed", error);
        } finally {
            setIsUploading(false);
        }
    };

    const handleDrag = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFile(e.dataTransfer.files[0]);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        e.preventDefault();
        if (e.target.files && e.target.files[0]) {
            handleFile(e.target.files[0]);
        }
    };

    return (
        <div
            className={`relative border-2 border-dashed rounded-lg p-6 flex flex-col items-center justify-center transition-colors ${dragActive ? "border-primary bg-primary/5" : "border-muted-foreground/25 hover:border-primary/50"
                } ${disabled ? "opacity-50 pointer-events-none" : ""}`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
        >
            <input
                type="file"
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                onChange={handleChange}
                accept=".pdf,.jpg,.jpeg,.png"
                disabled={disabled}
            />

            <div className="flex flex-col items-center text-center space-y-2 pointer-events-none">
                <div className="bg-muted p-3 rounded-full">
                    {isUploading ? (
                        <Upload className="h-6 w-6 text-muted-foreground animate-bounce" />
                    ) : (
                        <FileText className="h-6 w-6 text-muted-foreground" />
                    )}
                </div>
                <div className="space-y-1">
                    <p className="text-sm font-medium">
                        {isUploading ? "Processing..." : "Click to upload or drag and drop"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                        Support for PDF, PNG, JPG (Max 5MB)
                    </p>
                </div>
            </div>
        </div>
    );
}
