import {
  Lock,
  Eye,
  EyeOff,
  Shield,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { useState } from "react";
import { toast } from "sonner";

/**
 * Security & Privacy Settings Page
 *
 * Design Philosophy: Civic Minimalism
 * - Clear, official language
 * - Trust-focused messaging
 * - POPIA compliance information
 * - Session and device management
 */
export default function SecurityPrivacy() {
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [dataSharing, setDataSharing] = useState(false);
  const [showSessions, setShowSessions] = useState(false);

  const handleTwoFactorToggle = () => {
    setTwoFactorEnabled(!twoFactorEnabled);
    toast.success(
      twoFactorEnabled
        ? "Two-factor authentication disabled"
        : "Two-factor authentication enabled"
    );
  };

  const handleDataSharingToggle = () => {
    setDataSharing(!dataSharing);
    toast.success(
      dataSharing
        ? "Data sharing preferences updated"
        : "Data sharing preferences updated"
    );
  };

  const handleRevokeSession = (sessionId: string) => {
    toast.success("Session revoked successfully");
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border p-8">
        <div className="max-w-4xl">
          <div className="flex items-center gap-3 mb-2">
            <Lock className="w-6 h-6 text-primary" />
            <h1 className="text-3xl font-serif font-bold text-foreground">
              Security & Privacy
            </h1>
          </div>
          <p className="text-muted-foreground">
            Manage your account security and data protection settings
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="p-8">
        <div className="max-w-4xl space-y-8">
          {/* Authentication Section */}
          <section className="space-y-4">
            <div>
              <h2 className="text-xl font-serif font-bold text-foreground mb-2">
                Authentication
              </h2>
              <p className="text-sm text-muted-foreground">
                Secure your account with additional verification methods
              </p>
            </div>

            <Card className="p-6 space-y-4">
              {/* Password */}
              <div className="flex items-center justify-between py-4 border-b border-border last:border-0">
                <div>
                  <p className="font-sans font-medium text-foreground">
                    Password
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Last changed 3 months ago
                  </p>
                </div>
                <Button variant="outline" size="sm">
                  Change Password
                </Button>
              </div>

              {/* Two-Factor Authentication */}
              <div className="flex items-center justify-between py-4 border-b border-border last:border-0">
                <div className="flex-1">
                  <p className="font-sans font-medium text-foreground">
                    Two-Factor Authentication
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Add an extra layer of security to your account
                  </p>
                </div>
                <Switch
                  checked={twoFactorEnabled}
                  onCheckedChange={handleTwoFactorToggle}
                />
              </div>

              {/* Biometric Login */}
              <div className="flex items-center justify-between py-4">
                <div className="flex-1">
                  <p className="font-sans font-medium text-foreground">
                    Biometric Login
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Use fingerprint or face recognition (mobile only)
                  </p>
                </div>
                <Switch defaultChecked={true} />
              </div>
            </Card>
          </section>

          {/* Data & Privacy Section */}
          <section className="space-y-4">
            <div>
              <h2 className="text-xl font-serif font-bold text-foreground mb-2">
                Data & Privacy
              </h2>
              <p className="text-sm text-muted-foreground">
                Control how your data is used and protected
              </p>
            </div>

            <Card className="p-6 space-y-4">
              {/* Data Sharing */}
              <div className="flex items-center justify-between py-4 border-b border-border">
                <div className="flex-1">
                  <p className="font-sans font-medium text-foreground">
                    Data Sharing with Employers
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Allow employers to view your profile when you apply
                  </p>
                </div>
                <Switch
                  checked={dataSharing}
                  onCheckedChange={handleDataSharingToggle}
                />
              </div>

              {/* Analytics */}
              <div className="flex items-center justify-between py-4 border-b border-border">
                <div className="flex-1">
                  <p className="font-sans font-medium text-foreground">
                    Analytics & Improvements
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Help us improve Smart83 by sharing usage data
                  </p>
                </div>
                <Switch defaultChecked={true} />
              </div>

              {/* Marketing */}
              <div className="flex items-center justify-between py-4">
                <div className="flex-1">
                  <p className="font-sans font-medium text-foreground">
                    Marketing Communications
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Receive emails about new jobs and platform updates
                  </p>
                </div>
                <Switch defaultChecked={true} />
              </div>
            </Card>
          </section>

          {/* POPIA Compliance */}
          <section className="space-y-4">
            <div>
              <h2 className="text-xl font-serif font-bold text-foreground mb-2">
                POPIA Compliance
              </h2>
              <p className="text-sm text-muted-foreground">
                Your data is protected under the Protection of Personal
                Information Act (POPIA)
              </p>
            </div>

            <Card className="p-6 bg-primary/5 border-primary/20 space-y-4">
              <div className="flex gap-3">
                <Shield className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-sans font-medium text-foreground mb-1">
                    Your Data is Protected
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Smart83 complies with POPIA and international data
                    protection standards. Your personal information is encrypted
                    and stored securely.
                  </p>
                  <Button variant="link" size="sm" className="mt-2 p-0">
                    Read our Privacy Policy →
                  </Button>
                </div>
              </div>
            </Card>
          </section>

          {/* Sessions & Devices */}
          <section className="space-y-4">
            <div>
              <h2 className="text-xl font-serif font-bold text-foreground mb-2">
                Active Sessions
              </h2>
              <p className="text-sm text-muted-foreground">
                Manage devices where you're currently logged in
              </p>
            </div>

            <Card className="p-6 space-y-4">
              {/* Current Session */}
              <div className="flex items-start justify-between py-4 border-b border-border">
                <div>
                  <p className="font-sans font-medium text-foreground">
                    Chrome on macOS
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Last active: Just now
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    <CheckCircle2 className="w-4 h-4 text-green-600" />
                    <span className="text-xs font-sans text-green-600">
                      Current device
                    </span>
                  </div>
                </div>
              </div>

              {/* Other Sessions */}
              {showSessions && (
                <>
                  <div className="flex items-start justify-between py-4 border-b border-border">
                    <div>
                      <p className="font-sans font-medium text-foreground">
                        Safari on iPhone
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Last active: 2 hours ago
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleRevokeSession("safari-iphone")}
                    >
                      Revoke
                    </Button>
                  </div>

                  <div className="flex items-start justify-between py-4">
                    <div>
                      <p className="font-sans font-medium text-foreground">
                        Firefox on Windows
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Last active: 1 day ago
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleRevokeSession("firefox-windows")}
                    >
                      Revoke
                    </Button>
                  </div>
                </>
              )}

              {!showSessions && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowSessions(true)}
                  className="w-full justify-center"
                >
                  Show other sessions
                </Button>
              )}
            </Card>
          </section>

          {/* Danger Zone */}
          <section className="space-y-4 pt-8 border-t border-border">
            <div>
              <h2 className="text-xl font-serif font-bold text-foreground mb-2">
                Danger Zone
              </h2>
              <p className="text-sm text-muted-foreground">
                Irreversible actions
              </p>
            </div>

            <Card className="p-6 border-destructive/20 bg-destructive/5 space-y-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="font-sans font-medium text-foreground mb-1">
                    Delete Account
                  </p>
                  <p className="text-sm text-muted-foreground mb-4">
                    Permanently delete your account and all associated data.
                    This action cannot be undone.
                  </p>
                  <Button variant="destructive" size="sm">
                    Delete Account
                  </Button>
                </div>
              </div>
            </Card>
          </section>
        </div>
      </div>
    </div>
  );
}
