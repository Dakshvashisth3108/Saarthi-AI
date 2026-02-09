import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function TaxPage() {
    return (
        <div className="container py-10 max-w-4xl">
            <h1 className="text-3xl font-bold mb-6">Income Tax Filing</h1>
            <div className="grid gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Upload Form 16</CardTitle>
                        <CardDescription>Upload your Form 16 PDF to auto-fill details.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="border-2 border-dashed rounded-lg p-10 flex flex-col items-center justify-center text-muted-foreground gap-4">
                            <p>Drag and drop your PDF here</p>
                            <Button variant="secondary">Select File</Button>
                        </div>
                    </CardContent>
                </Card>

                <div className="flex justify-end">
                    <Button disabled>Start Filing</Button>
                </div>
            </div>
        </div>
    );
}
