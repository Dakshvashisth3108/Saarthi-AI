"use client";

import { useState } from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link2, Search, FileText } from "lucide-react";
import Link from 'next/link';

// Mock database of forms
const FORMS_DB = [
    { id: "pan-new", name: "New PAN Card (Form 49A)", category: "Identity", url: "https://www.onlineservices.nsdl.com/paam/endUserRegisterContact.html" },
    { id: "pan-correction", name: "PAN Correction", category: "Identity", url: "https://www.onlineservices.nsdl.com/paam/endUserRegisterContact.html" },
    { id: "aadhaar-update", name: "Aadhaar Update", category: "Identity", url: "https://myaadhaar.uidai.gov.in/" },
    { id: "itr-1", name: "ITR-1 (Sahaj)", category: "Tax", url: "https://eportal.incometax.gov.in/" },
    { id: "itr-4", name: "ITR-4 (Sugam)", category: "Tax", url: "https://eportal.incometax.gov.in/" },
    { id: "passport-new", name: "New Passport Application", category: "Travel", url: "https://portal2.passportindia.gov.in/" },
    { id: "dl-renewal", name: "Driving License Renewal", category: "Transport", url: "https://parivahan.gov.in/" },
    { id: "voter-id", name: "Voter ID Registration", category: "Identity", url: "https://voters.eci.gov.in/" },
];

export default function GovFormPage() {
    const [query, setQuery] = useState("");
    const [results, setResults] = useState<typeof FORMS_DB>([]);
    const [hasSearched, setHasSearched] = useState(false);

    const handleSearch = () => {
        if (!query.trim()) {
            setResults([]);
            setHasSearched(false);
            return;
        }

        const filtered = FORMS_DB.filter(form =>
            form.name.toLowerCase().includes(query.toLowerCase()) ||
            form.category.toLowerCase().includes(query.toLowerCase())
        );
        setResults(filtered);
        setHasSearched(true);
    };

    return (
        <div className="container py-10 max-w-4xl min-h-[calc(100vh-4rem)]">
            <h1 className="text-3xl font-bold mb-6">Government Forms Assistant</h1>

            <Card className="mb-8">
                <CardHeader>
                    <CardTitle>Select Form Type</CardTitle>
                    <CardDescription>Search for the government form you need help with (e.g. PAN, Passport, ITR).</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid gap-2">
                        <Label htmlFor="form-type">Form Name</Label>
                        <div className="flex gap-2">
                            <Input
                                id="form-type"
                                placeholder="Search here..."
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                            />
                            <Button onClick={handleSearch}>
                                <Search className="w-4 h-4 mr-2" />
                                Search
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {hasSearched && (
                <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <h2 className="text-xl font-semibold">Search Results</h2>
                    {results.length === 0 ? (
                        <div className="p-8 text-center border rounded-lg bg-muted/50 text-muted-foreground">
                            No forms found matching "{query}". Try "PAN", "Tax", or "Passport".
                        </div>
                    ) : (
                        <div className="grid gap-4 md:grid-cols-2">
                            {results.map((form) => (
                                <Card key={form.id} className="hover:shadow-md transition-shadow">
                                    <CardHeader className="pb-3">
                                        <CardTitle className="text-base flex items-center justify-between">
                                            {form.name}
                                            <span className="text-xs font-normal px-2 py-1 rounded-full bg-primary/10 text-primary">
                                                {form.category}
                                            </span>
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="flex justify-between items-center">
                                            <Button variant="outline" size="sm" asChild>
                                                <a href={form.url} target="_blank" rel="noopener noreferrer">
                                                    Visit Portal <Link2 className="w-3 h-3 ml-2" />
                                                </a>
                                            </Button>
                                            <Button size="sm" asChild>
                                                <Link href={`/chat?context=${encodeURIComponent("Help me with " + form.name)}`}>
                                                    Get Help <FileText className="w-3 h-3 ml-2" />
                                                </Link>
                                            </Button>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
