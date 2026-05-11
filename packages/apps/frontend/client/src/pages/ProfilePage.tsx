/**
 * ProfilePage Component
 * Main profile management page with all forms
 */

import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ProfileCompletionBar } from '@/components/ProfileCompletionBar';
import { PersonalInfoForm } from '@/components/PersonalInfoForm';
import { EducationForm } from '@/components/EducationForm';
import { WorkExperienceForm } from '@/components/WorkExperienceForm';
import { SkillsForm } from '@/components/SkillsForm';
import { useProfileStore } from '@/stores/profileStore';
import { toast } from 'sonner';
import { User, BookOpen, Briefcase, Zap } from 'lucide-react';

export function ProfilePage() {
  const { completionPercentage } = useProfileStore();
  const [activeTab, setActiveTab] = useState('personal');

  const handleSave = () => {
    toast.success('Profile updated successfully!');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Your Profile</h1>
          <p className="text-slate-600">Manage your professional information and qualifications</p>
        </div>

        {/* Completion Bar */}
        <div className="mb-8">
          <ProfileCompletionBar showLabel={true} showPercentage={true} />
        </div>

        {/* Profile Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4 mb-8">
            <TabsTrigger value="personal" className="flex items-center gap-2">
              <User className="h-4 w-4" />
              <span className="hidden sm:inline">Personal</span>
            </TabsTrigger>
            <TabsTrigger value="education" className="flex items-center gap-2">
              <BookOpen className="h-4 w-4" />
              <span className="hidden sm:inline">Education</span>
            </TabsTrigger>
            <TabsTrigger value="experience" className="flex items-center gap-2">
              <Briefcase className="h-4 w-4" />
              <span className="hidden sm:inline">Experience</span>
            </TabsTrigger>
            <TabsTrigger value="skills" className="flex items-center gap-2">
              <Zap className="h-4 w-4" />
              <span className="hidden sm:inline">Skills</span>
            </TabsTrigger>
          </TabsList>

          {/* Personal Info Tab */}
          <TabsContent value="personal" className="space-y-6">
            <PersonalInfoForm onSave={handleSave} />
          </TabsContent>

          {/* Education Tab */}
          <TabsContent value="education" className="space-y-6">
            <EducationForm />
          </TabsContent>

          {/* Experience Tab */}
          <TabsContent value="experience" className="space-y-6">
            <WorkExperienceForm />
          </TabsContent>

          {/* Skills Tab */}
          <TabsContent value="skills" className="space-y-6">
            <SkillsForm />
          </TabsContent>
        </Tabs>

        {/* Tips Card */}
        <Card className="mt-8 p-6 bg-amber-50 border-amber-200">
          <h3 className="font-semibold text-amber-900 mb-2">💡 Profile Tips</h3>
          <ul className="text-sm text-amber-800 space-y-1">
            <li>• Complete all sections to increase your profile visibility</li>
            <li>• Add specific skills that match job requirements</li>
            <li>• Include detailed descriptions of your work experience</li>
            <li>• Keep your information up to date</li>
          </ul>
        </Card>
      </div>
    </div>
  );
}

export default ProfilePage;
