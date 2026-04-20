import { useState } from "react";
import { Upload, CheckCircle2, AlertCircle, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";

export type DocumentState =
  | "empty"
  | "uploading"
  | "uploaded"
  | "verified"
  | "expired";

export interface Document {
  id: string;
  name: string;
  type: "cv" | "id" | "certificate" | "supporting";
  state: DocumentState;
  uploadedAt?: Date;
  expiresAt?: Date;
  progress?: number;
}

interface DocumentVaultProps {
  documents: Document[];
  onUpload: (documentId: string, file: File) => void;
  onRemove: (documentId: string) => void;
}

/**
 * Smart83 Document Vault Component
 *
 * Design Philosophy: Civic Minimalism
 * - Clear document states (Empty, Uploading, Verified, Expired)
 * - Visual progress indicators without spinners
 * - Profile completeness gauge
 * - Accessibility-first: high contrast, clear status indicators
 */
export function DocumentVault({
  documents,
  onUpload,
  onRemove,
}: DocumentVaultProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  // Calculate profile completion percentage
  const verifiedCount = documents.filter(d => d.state === "verified").length;
  const completionPercentage = Math.round(
    (verifiedCount / documents.length) * 100
  );

  const getStateIcon = (state: DocumentState) => {
    switch (state) {
      case "uploading":
        return <Clock className="w-5 h-5 text-primary animate-pulse" />;
      case "verified":
        return <CheckCircle2 className="w-5 h-5 text-primary" />;
      case "expired":
        return <AlertCircle className="w-5 h-5 text-destructive" />;
      default:
        return <Upload className="w-5 h-5 text-muted-foreground" />;
    }
  };

  const getStateLabel = (state: DocumentState) => {
    switch (state) {
      case "uploading":
        return "Uploading...";
      case "verified":
        return "Verified";
      case "expired":
        return "Expired";
      case "uploaded":
        return "Uploaded";
      default:
        return "Empty";
    }
  };

  const handleFileSelect = (
    documentId: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (file) {
      onUpload(documentId, file);
      toast.success(`${file.name} uploaded`, {
        description: "Your document is being verified.",
      });
    }
  };

  return (
    <div className="space-y-8">
      {/* Profile Completion Header */}
      <div className="smart83-card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-serif font-bold text-foreground">
            Canonical Profile
          </h2>
          <span className="text-3xl font-serif font-bold text-primary">
            {completionPercentage}%
          </span>
        </div>
        <Progress value={completionPercentage} className="h-2" />
        <p className="text-sm text-muted-foreground mt-3">
          {verifiedCount} of {documents.length} documents verified
        </p>
      </div>

      {/* Document Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {documents.map(doc => (
          <div
            key={doc.id}
            className="smart83-card relative overflow-hidden transition-shadow hover:shadow-md"
            onMouseEnter={() => setHoveredId(doc.id)}
            onMouseLeave={() => setHoveredId(null)}
          >
            {/* Document Header */}
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <h3 className="font-serif font-bold text-foreground capitalize">
                  {doc.name}
                </h3>
                <p className="text-xs text-muted-foreground mt-1">
                  {getStateLabel(doc.state)}
                </p>
              </div>
              <div className="flex-shrink-0">{getStateIcon(doc.state)}</div>
            </div>

            {/* Upload Progress */}
            {doc.state === "uploading" && doc.progress !== undefined && (
              <div className="mb-4">
                <Progress value={doc.progress} className="h-1.5" />
                <p className="text-xs text-muted-foreground mt-2">
                  {doc.progress}% complete
                </p>
              </div>
            )}

            {/* Document Info */}
            {doc.uploadedAt && (
              <p className="text-xs text-muted-foreground mb-4">
                Uploaded: {doc.uploadedAt.toLocaleDateString()}
              </p>
            )}

            {doc.state === "expired" && doc.expiresAt && (
              <p className="text-xs text-destructive mb-4">
                Expired: {doc.expiresAt.toLocaleDateString()}
              </p>
            )}

            {/* Action Buttons */}
            <div className="flex gap-2">
              {doc.state === "empty" || doc.state === "expired" ? (
                <label className="flex-1">
                  <input
                    type="file"
                    className="hidden"
                    onChange={e => handleFileSelect(doc.id, e)}
                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                  />
                  <Button
                    variant="outline"
                    className="w-full font-sans text-sm cursor-pointer"
                    asChild
                  >
                    <span>
                      {doc.state === "expired" ? "Re-upload" : "Upload"}
                    </span>
                  </Button>
                </label>
              ) : (
                <Button
                  variant="outline"
                  className="flex-1 font-sans text-sm"
                  disabled
                >
                  {doc.state === "verified" ? "Verified" : "Pending"}
                </Button>
              )}

              {doc.state !== "empty" && (
                <Button
                  variant="ghost"
                  className="font-sans text-sm text-destructive hover:text-destructive"
                  onClick={() => {
                    onRemove(doc.id);
                    toast.info("Document removed");
                  }}
                >
                  Remove
                </Button>
              )}
            </div>

            {/* Hover Overlay */}
            {hoveredId === doc.id && doc.state === "verified" && (
              <div className="absolute inset-0 bg-primary/5 rounded-md pointer-events-none" />
            )}
          </div>
        ))}
      </div>

      {/* Vault Status Footer */}
      <div className="border-t border-border pt-6">
        <h3 className="font-serif font-bold text-foreground mb-3">
          Ready for Applications?
        </h3>
        {completionPercentage === 100 ? (
          <div className="flex items-center gap-3 text-sm text-primary">
            <CheckCircle2 className="w-5 h-5" />
            <span>Your profile is complete and ready for Z83 auto-fill.</span>
          </div>
        ) : (
          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            <AlertCircle className="w-5 h-5" />
            <span>
              Complete {documents.length - verifiedCount} more document
              {documents.length - verifiedCount !== 1 ? "s" : ""} to enable
              auto-fill.
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
