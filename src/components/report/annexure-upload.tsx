"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Trash2, Upload, FileText, Download } from "lucide-react";
import { toast } from "sonner";

interface Annexure {
  id: string;
  fileName: string;
  fileSize: number;
  uploadedAt: string;
  url?: string | null;
}

interface AnnexureUploadProps {
  reportId: string;
  annexures: Annexure[];
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function AnnexureUpload({
  reportId,
  annexures: initialAnnexures,
}: AnnexureUploadProps) {
  const [annexures, setAnnexures] = useState<Annexure[]>(initialAnnexures);
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    try {
      const formData = new FormData();
      for (const file of Array.from(files)) {
        formData.append("files", file);
      }

      const res = await fetch(`/api/reports/${reportId}/annexures`, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error("Failed to upload files");

      const newAnnexures = await res.json();
      setAnnexures((prev) => [...prev, ...newAnnexures]);
      toast.success("File(s) uploaded successfully");
    } catch {
      toast.error("Failed to upload file(s)");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleDelete = async (annexureId: string) => {
    try {
      const res = await fetch(`/api/reports/${reportId}/annexures`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ annexureId }),
      });
      if (!res.ok) throw new Error("Failed to delete");
      setAnnexures((prev) => prev.filter((a) => a.id !== annexureId));
      toast.success("File deleted");
    } catch {
      toast.error("Failed to delete file");
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Annexures</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* File list */}
        {annexures.length > 0 ? (
          <div className="space-y-2">
            {annexures.map((annexure) => (
              <div
                key={annexure.id}
                className="flex items-center justify-between rounded-lg border p-3"
              >
                <div className="flex items-center gap-3">
                  <FileText className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">{annexure.fileName}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatFileSize(annexure.fileSize)} &middot; Uploaded{" "}
                      {new Date(annexure.uploadedAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  {annexure.url && (
                    <a
                      href={annexure.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      download={annexure.fileName}
                    >
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        type="button"
                      >
                        <Download className="h-4 w-4" />
                      </Button>
                    </a>
                  )}
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(annexure.id)}
                    className="h-8 w-8 text-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground py-4 text-center">
            No annexures uploaded yet.
          </p>
        )}

        {/* Upload input */}
        <div className="flex items-center gap-3">
          <label className="cursor-pointer">
            <Button
              variant="outline"
              disabled={uploading}
              className="gap-2"
              type="button"
              onClick={() => document.getElementById("annexure-input")?.click()}
            >
              <Upload className="h-4 w-4" />
              {uploading ? "Uploading..." : "Upload Files"}
            </Button>
            <input
              id="annexure-input"
              type="file"
              multiple
              onChange={handleUpload}
              className="sr-only"
            />
          </label>
          <span className="text-xs text-muted-foreground">
            PDF, DOC, DOCX, images accepted
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
