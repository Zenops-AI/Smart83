/**
 * SkillsForm Component
 * Manages user skills with add/remove functionality
 */

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useProfileStore } from '@/stores/profileStore';
import { Loader2, Plus, X } from 'lucide-react';

const SUGGESTED_SKILLS = [
  'JavaScript',
  'Python',
  'React',
  'Node.js',
  'SQL',
  'Docker',
  'AWS',
  'Git',
  'TypeScript',
  'Java',
  'C++',
  'Go',
  'Kubernetes',
  'MongoDB',
  'PostgreSQL',
  'GraphQL',
  'REST API',
  'Agile',
  'Project Management',
  'Leadership',
  'Communication',
  'Problem Solving',
  'Data Analysis',
  'Machine Learning',
];

export function SkillsForm() {
  const { profile, addSkill, removeSkill } = useProfileStore();
  const [newSkill, setNewSkill] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const handleAddSkill = async (skill: string) => {
    if (!skill.trim()) return;

    setIsLoading(true);
    try {
      await new Promise((r) => setTimeout(r, 200));
      addSkill(skill.trim());
      setNewSkill('');
      setShowSuggestions(false);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemoveSkill = async (skill: string) => {
    setIsLoading(true);
    try {
      await new Promise((r) => setTimeout(r, 200));
      removeSkill(skill);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredSuggestions = SUGGESTED_SKILLS.filter(
    (skill) =>
      skill.toLowerCase().includes(newSkill.toLowerCase()) &&
      !profile.skills.includes(skill)
  );

  return (
    <Card className="p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-900">Skills</h2>
        <p className="text-slate-600 text-sm mt-1">Add your professional skills and competencies</p>
      </div>

      {/* Current Skills */}
      {profile.skills.length > 0 && (
        <div className="mb-6">
          <h3 className="font-semibold text-slate-900 mb-3">Your Skills</h3>
          <div className="flex flex-wrap gap-2">
            {profile.skills.map((skill) => (
              <Badge
                key={skill}
                variant="secondary"
                className="flex items-center gap-2 px-3 py-1.5"
              >
                {skill}
                <button
                  onClick={() => handleRemoveSkill(skill)}
                  disabled={isLoading}
                  className="hover:text-red-600 disabled:opacity-50"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
          </div>
        </div>
      )}

      {/* Add Skill Form */}
      <div className="space-y-4 border-t pt-6">
        <h3 className="font-semibold text-slate-900">Add Skill</h3>

        <div className="relative">
          <div className="flex gap-2">
            <Input
              placeholder="Type a skill..."
              value={newSkill}
              onChange={(e) => {
                setNewSkill(e.target.value);
                setShowSuggestions(true);
              }}
              onFocus={() => setShowSuggestions(true)}
              disabled={isLoading}
              className="flex-1"
            />
            <Button
              onClick={() => handleAddSkill(newSkill)}
              disabled={isLoading || !newSkill.trim()}
              className="bg-amber-600 hover:bg-amber-700 text-white"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Plus className="h-4 w-4" />
              )}
            </Button>
          </div>

          {/* Suggestions Dropdown */}
          {showSuggestions && newSkill && filteredSuggestions.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-200 rounded-lg shadow-lg z-10 max-h-48 overflow-y-auto">
              {filteredSuggestions.map((skill) => (
                <button
                  key={skill}
                  onClick={() => handleAddSkill(skill)}
                  disabled={isLoading}
                  className="w-full text-left px-4 py-2 hover:bg-slate-100 disabled:opacity-50 first:rounded-t-lg last:rounded-b-lg"
                >
                  {skill}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Suggested Skills */}
        {!newSkill && (
          <div>
            <p className="text-sm text-slate-600 mb-2">Popular skills:</p>
            <div className="flex flex-wrap gap-2">
              {SUGGESTED_SKILLS.slice(0, 8).map((skill) => (
                <button
                  key={skill}
                  onClick={() => handleAddSkill(skill)}
                  disabled={isLoading || profile.skills.includes(skill)}
                  className="px-3 py-1.5 text-sm border border-slate-300 rounded-full hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  + {skill}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <p className="text-sm text-blue-900">
          <span className="font-semibold">{profile.skills.length}</span> skill
          {profile.skills.length !== 1 ? 's' : ''} added
        </p>
      </div>
    </Card>
  );
}

export default SkillsForm;
