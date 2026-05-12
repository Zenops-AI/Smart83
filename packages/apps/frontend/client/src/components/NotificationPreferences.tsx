/**
 * NotificationPreferences Component
 * Manages notification settings
 */

import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Bell, Mail, MessageSquare, Zap } from 'lucide-react';

interface NotificationSettings {
  emailNotifications: boolean;
  pushNotifications: boolean;
  jobAlerts: boolean;
  applicationUpdates: boolean;
  weeklyDigest: boolean;
  newJobs: boolean;
}

export function NotificationPreferences() {
  const [settings, setSettings] = useState<NotificationSettings>({
    emailNotifications: true,
    pushNotifications: true,
    jobAlerts: true,
    applicationUpdates: true,
    weeklyDigest: true,
    newJobs: true,
  });

  const [isSaving, setIsSaving] = useState(false);

  const handleToggle = (key: keyof NotificationSettings) => {
    setSettings((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await new Promise((r) => setTimeout(r, 500));
      console.log('Notification settings saved:', settings);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Card className="p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-900">Notification Preferences</h2>
        <p className="text-slate-600 text-sm mt-1">Control how and when you receive notifications</p>
      </div>

      <div className="space-y-4">
        {/* Email Notifications */}
        <div className="flex items-center justify-between p-4 border border-slate-200 rounded-lg">
          <div className="flex items-center gap-3">
            <Mail className="h-5 w-5 text-blue-600" />
            <div>
              <p className="font-semibold text-slate-900">Email Notifications</p>
              <p className="text-sm text-slate-600">Receive updates via email</p>
            </div>
          </div>
          <input
            type="checkbox"
            checked={settings.emailNotifications}
            onChange={() => handleToggle('emailNotifications')}
            className="w-5 h-5 cursor-pointer"
          />
        </div>

        {/* Push Notifications */}
        <div className="flex items-center justify-between p-4 border border-slate-200 rounded-lg">
          <div className="flex items-center gap-3">
            <Bell className="h-5 w-5 text-orange-600" />
            <div>
              <p className="font-semibold text-slate-900">Push Notifications</p>
              <p className="text-sm text-slate-600">Receive browser notifications</p>
            </div>
          </div>
          <input
            type="checkbox"
            checked={settings.pushNotifications}
            onChange={() => handleToggle('pushNotifications')}
            className="w-5 h-5 cursor-pointer"
          />
        </div>

        {/* Job Alerts */}
        <div className="flex items-center justify-between p-4 border border-slate-200 rounded-lg">
          <div className="flex items-center gap-3">
            <Zap className="h-5 w-5 text-yellow-600" />
            <div>
              <p className="font-semibold text-slate-900">Job Alerts</p>
              <p className="text-sm text-slate-600">Get notified about new matching jobs</p>
            </div>
          </div>
          <input
            type="checkbox"
            checked={settings.jobAlerts}
            onChange={() => handleToggle('jobAlerts')}
            className="w-5 h-5 cursor-pointer"
          />
        </div>

        {/* Application Updates */}
        <div className="flex items-center justify-between p-4 border border-slate-200 rounded-lg">
          <div className="flex items-center gap-3">
            <MessageSquare className="h-5 w-5 text-green-600" />
            <div>
              <p className="font-semibold text-slate-900">Application Updates</p>
              <p className="text-sm text-slate-600">Get notified about application status changes</p>
            </div>
          </div>
          <input
            type="checkbox"
            checked={settings.applicationUpdates}
            onChange={() => handleToggle('applicationUpdates')}
            className="w-5 h-5 cursor-pointer"
          />
        </div>

        {/* Weekly Digest */}
        <div className="flex items-center justify-between p-4 border border-slate-200 rounded-lg">
          <div className="flex items-center gap-3">
            <Bell className="h-5 w-5 text-purple-600" />
            <div>
              <p className="font-semibold text-slate-900">Weekly Digest</p>
              <p className="text-sm text-slate-600">Receive a weekly summary of your activity</p>
            </div>
          </div>
          <input
            type="checkbox"
            checked={settings.weeklyDigest}
            onChange={() => handleToggle('weeklyDigest')}
            className="w-5 h-5 cursor-pointer"
          />
        </div>

        {/* New Jobs */}
        <div className="flex items-center justify-between p-4 border border-slate-200 rounded-lg">
          <div className="flex items-center gap-3">
            <Zap className="h-5 w-5 text-red-600" />
            <div>
              <p className="font-semibold text-slate-900">New Jobs</p>
              <p className="text-sm text-slate-600">Get notified about newly posted jobs</p>
            </div>
          </div>
          <input
            type="checkbox"
            checked={settings.newJobs}
            onChange={() => handleToggle('newJobs')}
            className="w-5 h-5 cursor-pointer"
          />
        </div>
      </div>

      {/* Save Button */}
      <div className="mt-6 flex gap-3">
        <Button
          onClick={handleSave}
          className="flex-1 bg-amber-600 hover:bg-amber-700 text-white"
          disabled={isSaving}
        >
          {isSaving ? 'Saving...' : 'Save Preferences'}
        </Button>
      </div>
    </Card>
  );
}

export default NotificationPreferences;
