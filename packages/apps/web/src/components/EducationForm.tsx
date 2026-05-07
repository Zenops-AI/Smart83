/**
 * EducationForm Component
 * Manages education history entries
 */

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { useProfileStore, type Education } from '@/stores/profileStore';
import { Loader2, Plus, Trash2 } from 'lucide-react';

const educationSchema = z.object({
  institution: z.string().min(2, 'Institution name is required'),
  degree: z.string().min(2, 'Degree is required'),
  field: z.string().min(2, 'Field of study is required'),
  startYear: z.coerce.number().min(1900).max(new Date().getFullYear()),
  endYear: z.coerce.number().optional(),
});

type EducationData = z.infer<typeof educationSchema>;

export function EducationForm() {
  const { profile, addEducation, removeEducation, updateEducation } = useProfileStore();
  const [isLoading, setIsLoading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(educationSchema),
    defaultValues: {
      institution: '',
      degree: '',
      field: '',
      startYear: new Date().getFullYear(),
    },
  });

  const onSubmit = async (data: any) => {
    setIsLoading(true);
    try {
      await new Promise((r) => setTimeout(r, 300));

      if (editingId) {
        updateEducation(editingId, data);
        setEditingId(null);
      } else {
        addEducation({
          id: `edu_${Date.now()}`,
          ...data,
        });
      }

      reset();
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (education: Education) => {
    setEditingId(education.id);
    reset(education);
  };

  const handleDelete = (id: string) => {
    removeEducation(id);
  };

  return (
    <Card className="p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-900">Education</h2>
        <p className="text-slate-600 text-sm mt-1">Add your educational qualifications</p>
      </div>

      {/* Education List */}
      {profile.education.length > 0 && (
        <div className="mb-6 space-y-3">
          {profile.education.map((edu) => (
            <div
              key={edu.id}
              className="p-4 border border-slate-200 rounded-lg flex justify-between items-start"
            >
              <div className="flex-1">
                <h3 className="font-semibold text-slate-900">{edu.degree}</h3>
                <p className="text-slate-600 text-sm">{edu.institution}</p>
                <p className="text-slate-500 text-sm">
                  {edu.field} • {edu.startYear}
                  {edu.endYear ? ` - ${edu.endYear}` : ' - Present'}
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleEdit(edu)}
                  disabled={isLoading}
                >
                  Edit
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => handleDelete(edu.id)}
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
          {editingId ? 'Edit Education' : 'Add Education'}
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="institution" className="block text-sm font-medium text-slate-700 mb-1">
              Institution *
            </label>
            <Input
              id="institution"
              placeholder="University of Cape Town"
              {...register('institution')}
              className={errors.institution ? 'border-red-500' : ''}
              disabled={isLoading}
            />
            {errors.institution && (
              <p className="text-red-500 text-sm mt-1">{errors.institution.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="degree" className="block text-sm font-medium text-slate-700 mb-1">
              Degree *
            </label>
            <Input
              id="degree"
              placeholder="Bachelor of Science"
              {...register('degree')}
              className={errors.degree ? 'border-red-500' : ''}
              disabled={isLoading}
            />
            {errors.degree && (
              <p className="text-red-500 text-sm mt-1">{errors.degree.message}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="field" className="block text-sm font-medium text-slate-700 mb-1">
              Field of Study *
            </label>
            <Input
              id="field"
              placeholder="Computer Science"
              {...register('field')}
              className={errors.field ? 'border-red-500' : ''}
              disabled={isLoading}
            />
            {errors.field && (
              <p className="text-red-500 text-sm mt-1">{errors.field.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="startYear" className="block text-sm font-medium text-slate-700 mb-1">
              Start Year *
            </label>
            <Input
              id="startYear"
              type="number"
              placeholder="2015"
              {...register('startYear')}
              className={errors.startYear ? 'border-red-500' : ''}
              disabled={isLoading}
            />
            {errors.startYear && (
              <p className="text-red-500 text-sm mt-1">{errors.startYear.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="endYear" className="block text-sm font-medium text-slate-700 mb-1">
              End Year
            </label>
            <Input
              id="endYear"
              type="number"
              placeholder="2019"
              {...register('endYear')}
              className={errors.endYear ? 'border-red-500' : ''}
              disabled={isLoading}
            />
            {errors.endYear && (
              <p className="text-red-500 text-sm mt-1">{errors.endYear.message}</p>
            )}
          </div>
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
                {editingId ? 'Update Education' : 'Add Education'}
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

export default EducationForm;
