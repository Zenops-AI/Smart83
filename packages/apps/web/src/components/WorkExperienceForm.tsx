/**
 * WorkExperienceForm Component
 * Manages work experience entries
 */

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { useProfileStore, type WorkExperience } from '@/stores/profileStore';
import { Loader2, Plus, Trash2 } from 'lucide-react';

const workExperienceSchema = z.object({
  company: z.string().min(2, 'Company name is required'),
  position: z.string().min(2, 'Position is required'),
  startDate: z.string().min(1, 'Start date is required'),
  endDate: z.string().optional(),
  description: z.string().min(10, 'Description must be at least 10 characters'),
});

type WorkExperienceData = z.infer<typeof workExperienceSchema>;

export function WorkExperienceForm() {
  const { profile, addWorkExperience, removeWorkExperience, updateWorkExperience } =
    useProfileStore();
  const [isLoading, setIsLoading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<WorkExperienceData>({
    resolver: zodResolver(workExperienceSchema),
  });

  const onSubmit = async (data: WorkExperienceData) => {
    setIsLoading(true);
    try {
      await new Promise((r) => setTimeout(r, 300));

      if (editingId) {
        updateWorkExperience(editingId, data);
        setEditingId(null);
      } else {
        addWorkExperience({
          id: `work_${Date.now()}`,
          ...data,
        });
      }

      reset();
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (experience: WorkExperience) => {
    setEditingId(experience.id);
    reset(experience);
  };

  const handleDelete = (id: string) => {
    removeWorkExperience(id);
  };

  return (
    <Card className="p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-900">Work Experience</h2>
        <p className="text-slate-600 text-sm mt-1">Add your professional experience</p>
      </div>

      {/* Work Experience List */}
      {profile.workExperience.length > 0 && (
        <div className="mb-6 space-y-3">
          {profile.workExperience.map((exp) => (
            <div
              key={exp.id}
              className="p-4 border border-slate-200 rounded-lg flex justify-between items-start"
            >
              <div className="flex-1">
                <h3 className="font-semibold text-slate-900">{exp.position}</h3>
                <p className="text-slate-600 text-sm">{exp.company}</p>
                <p className="text-slate-500 text-sm">
                  {exp.startDate} {exp.endDate ? `- ${exp.endDate}` : '- Present'}
                </p>
                <p className="text-slate-600 text-sm mt-2">{exp.description}</p>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleEdit(exp)}
                  disabled={isLoading}
                >
                  Edit
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => handleDelete(exp.id)}
                  disabled={isLoading}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 border-t pt-6">
        <h3 className="font-semibold text-slate-900">
          {editingId ? 'Edit Work Experience' : 'Add Work Experience'}
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="company" className="block text-sm font-medium text-slate-700 mb-1">
              Company *
            </label>
            <Input
              id="company"
              placeholder="Acme Corporation"
              {...register('company')}
              className={errors.company ? 'border-red-500' : ''}
              disabled={isLoading}
            />
            {errors.company && (
              <p className="text-red-500 text-sm mt-1">{errors.company.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="position" className="block text-sm font-medium text-slate-700 mb-1">
              Position *
            </label>
            <Input
              id="position"
              placeholder="Senior Software Engineer"
              {...register('position')}
              className={errors.position ? 'border-red-500' : ''}
              disabled={isLoading}
            />
            {errors.position && (
              <p className="text-red-500 text-sm mt-1">{errors.position.message}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="startDate" className="block text-sm font-medium text-slate-700 mb-1">
              Start Date *
            </label>
            <Input
              id="startDate"
              type="month"
              {...register('startDate')}
              className={errors.startDate ? 'border-red-500' : ''}
              disabled={isLoading}
            />
            {errors.startDate && (
              <p className="text-red-500 text-sm mt-1">{errors.startDate.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="endDate" className="block text-sm font-medium text-slate-700 mb-1">
              End Date
            </label>
            <Input
              id="endDate"
              type="month"
              {...register('endDate')}
              className={errors.endDate ? 'border-red-500' : ''}
              disabled={isLoading}
            />
            {errors.endDate && (
              <p className="text-red-500 text-sm mt-1">{errors.endDate.message}</p>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="description" className="block text-sm font-medium text-slate-700 mb-1">
            Description *
          </label>
          <Textarea
            id="description"
            placeholder="Describe your responsibilities and achievements..."
            rows={4}
            {...register('description')}
            className={errors.description ? 'border-red-500' : ''}
            disabled={isLoading}
          />
          {errors.description && (
            <p className="text-red-500 text-sm mt-1">{errors.description.message}</p>
          )}
        </div>

        <div className="flex gap-3 pt-4">
          <Button
            type="submit"
            className="flex-1 bg-amber-600 hover:bg-amber-700 text-white"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Plus className="mr-2 h-4 w-4" />
                {editingId ? 'Update Experience' : 'Add Experience'}
              </>
            )}
          </Button>
          {editingId && (
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setEditingId(null);
                reset();
              }}
              disabled={isLoading}
            >
              Cancel
            </Button>
          )}
        </div>
      </form>
    </Card>
  );
}

export default WorkExperienceForm;
