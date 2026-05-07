import { AlertCircle, Clock, CheckCircle2 } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import type { Document } from '@/components/DocumentVault';

interface DocumentExpiryAlertsProps {
  documents: Document[];
}

/**
 * Document Expiry Alert Component
 * 
 * Shows alerts for:
 * - Expired documents (red)
 * - Expiring soon (< 30 days) (yellow)
 * - Valid documents (green)
 */
export function DocumentExpiryAlerts({ documents }: DocumentExpiryAlertsProps) {
  const now = new Date();
  const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

  // Categorize documents
  const expiredDocs = documents.filter((doc) => {
    if (!doc.expiresAt) return false;
    const expiryDate = new Date(doc.expiresAt);
    return expiryDate < now;
  });

  const expiringSoonDocs = documents.filter((doc) => {
    if (!doc.expiresAt) return false;
    const expiryDate = new Date(doc.expiresAt);
    return expiryDate >= now && expiryDate <= thirtyDaysFromNow;
  });

  if (expiredDocs.length === 0 && expiringSoonDocs.length === 0) {
    return null;
  }

  return (
    <div className="space-y-3">
      {/* Expired Documents Alert */}
      {expiredDocs.length > 0 && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Expired Documents</AlertTitle>
          <AlertDescription>
            <p className="mb-2">
              {expiredDocs.length} document(s) have expired and must be renewed:
            </p>
            <ul className="text-sm space-y-1 ml-4">
              {expiredDocs.map((doc) => (
                <li key={doc.id}>
                  • {doc.name} (expired{' '}
                  {formatDate(new Date(doc.expiresAt!))}
                  )
                </li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      )}

      {/* Expiring Soon Alert */}
      {expiringSoonDocs.length > 0 && (
        <Alert>
          <Clock className="h-4 w-4" />
          <AlertTitle>Documents Expiring Soon</AlertTitle>
          <AlertDescription>
            <p className="mb-2">
              {expiringSoonDocs.length} document(s) will expire within 30 days:
            </p>
            <ul className="text-sm space-y-1 ml-4">
              {expiringSoonDocs.map((doc) => {
                const daysUntilExpiry = Math.ceil(
                  (new Date(doc.expiresAt!).getTime() - now.getTime()) /
                    (1000 * 60 * 60 * 24)
                );
                return (
                  <li key={doc.id}>
                    • {doc.name} (expires in {daysUntilExpiry} days)
                  </li>
                );
              })}
            </ul>
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}

/**
 * Get document status badge
 */
export function getDocumentStatusBadge(
  doc: Document
): { label: string; color: string; icon: React.ReactNode } {
  const now = new Date();

  if (doc.state === 'empty') {
    return {
      label: 'Not Uploaded',
      color: 'bg-gray-100 text-gray-700',
      icon: <AlertCircle className="w-4 h-4" />,
    };
  }

  if (doc.state === 'uploading') {
    return {
      label: 'Uploading...',
      color: 'bg-blue-100 text-blue-700',
      icon: <Clock className="w-4 h-4 animate-spin" />,
    };
  }

  if (doc.state === 'uploaded') {
    return {
      label: 'Uploaded',
      color: 'bg-yellow-100 text-yellow-700',
      icon: <Clock className="w-4 h-4" />,
    };
  }

  // Check expiry for verified documents
  if (doc.state === 'verified' && doc.expiresAt) {
    const expiryDate = new Date(doc.expiresAt);
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    if (expiryDate < now) {
      return {
        label: 'Expired',
        color: 'bg-red-100 text-red-700',
        icon: <AlertCircle className="w-4 h-4" />,
      };
    }

    if (expiryDate <= thirtyDaysFromNow) {
      return {
        label: 'Expiring Soon',
        color: 'bg-orange-100 text-orange-700',
        icon: <Clock className="w-4 h-4" />,
      };
    }
  }

  return {
    label: 'Verified',
    color: 'bg-green-100 text-green-700',
    icon: <CheckCircle2 className="w-4 h-4" />,
  };
}

/**
 * Format date for display
 */
function formatDate(date: Date): string {
  return date.toLocaleDateString('en-ZA', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Calculate days until expiry
 */
export function getDaysUntilExpiry(expiresAt: string | Date): number {
  const now = new Date();
  const expiry = typeof expiresAt === 'string' ? new Date(expiresAt) : expiresAt;
  return Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

/**
 * Check if document is expired
 */
export function isDocumentExpired(expiresAt: string | Date): boolean {
  const now = new Date();
  const expiry = typeof expiresAt === 'string' ? new Date(expiresAt) : expiresAt;
  return expiry < now;
}

/**
 * Check if document is expiring soon (< 30 days)
 */
export function isDocumentExpiringSoon(expiresAt: string | Date): boolean {
  const now = new Date();
  const expiry = typeof expiresAt === 'string' ? new Date(expiresAt) : expiresAt;
  const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
  return expiry >= now && expiry <= thirtyDaysFromNow;
}
