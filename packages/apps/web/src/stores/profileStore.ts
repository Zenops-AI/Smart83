/**
 * Profile Store using Zustand
 * Manages user profile data with mock data
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Education {
  id: string;
  institution: string;
  degree: string;
  field: string;
  startYear: number;
  endYear?: number;
}

export interface WorkExperience {
  id: string;
  company: string;
  position: string;
  startDate: string;
  endDate?: string;
  description: string;
}

export interface UserProfile {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  bio?: string;
  profilePicture?: string;
  education: Education[];
  workExperience: WorkExperience[];
  skills: string[];
}

export interface ProfileState {
  profile: UserProfile;
  isLoading: boolean;
  error: string | null;
  completionPercentage: number;

  // Actions
  updateProfile: (updates: Partial<UserProfile>) => void;
  addEducation: (education: Education) => void;
  removeEducation: (id: string) => void;
  updateEducation: (id: string, updates: Partial<Education>) => void;
  addWorkExperience: (experience: WorkExperience) => void;
  removeWorkExperience: (id: string) => void;
  updateWorkExperience: (id: string, updates: Partial<WorkExperience>) => void;
  addSkill: (skill: string) => void;
  removeSkill: (skill: string) => void;
  setProfilePicture: (picture: string) => void;
  calculateCompletion: () => number;
  getProfile: () => UserProfile;
  clearError: () => void;
}

const calculateProfileCompletion = (profile: UserProfile): number => {
  const fields = [
    profile.firstName,
    profile.lastName,
    profile.email,
    profile.phone,
    profile.bio,
    profile.profilePicture,
  ];

  const filledFields = fields.filter((f) => f && f.length > 0).length;
  const baseCompletion = (filledFields / fields.length) * 40; // 40% for basic info

  const educationCompletion = profile.education.length > 0 ? 20 : 0;
  const workCompletion = profile.workExperience.length > 0 ? 20 : 0;
  const skillsCompletion = profile.skills.length > 0 ? 20 : 0;

  return Math.round(baseCompletion + educationCompletion + workCompletion + skillsCompletion);
};

export const useProfileStore = create<ProfileState>()(
  persist(
    (set, get) => ({
      profile: {
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        bio: '',
        profilePicture: '',
        education: [],
        workExperience: [],
        skills: [],
      },
      isLoading: false,
      error: null,
      completionPercentage: 0,

      updateProfile: (updates) => {
        set((state) => {
          const newProfile = { ...state.profile, ...updates };
          return {
            profile: newProfile,
            completionPercentage: calculateProfileCompletion(newProfile),
          };
        });
      },

      addEducation: (education) => {
        set((state) => {
          const newProfile = {
            ...state.profile,
            education: [...state.profile.education, education],
          };
          return {
            profile: newProfile,
            completionPercentage: calculateProfileCompletion(newProfile),
          };
        });
      },

      removeEducation: (id) => {
        set((state) => {
          const newProfile = {
            ...state.profile,
            education: state.profile.education.filter((e) => e.id !== id),
          };
          return {
            profile: newProfile,
            completionPercentage: calculateProfileCompletion(newProfile),
          };
        });
      },

      updateEducation: (id, updates) => {
        set((state) => {
          const newProfile = {
            ...state.profile,
            education: state.profile.education.map((e) =>
              e.id === id ? { ...e, ...updates } : e
            ),
          };
          return {
            profile: newProfile,
            completionPercentage: calculateProfileCompletion(newProfile),
          };
        });
      },

      addWorkExperience: (experience) => {
        set((state) => {
          const newProfile = {
            ...state.profile,
            workExperience: [...state.profile.workExperience, experience],
          };
          return {
            profile: newProfile,
            completionPercentage: calculateProfileCompletion(newProfile),
          };
        });
      },

      removeWorkExperience: (id) => {
        set((state) => {
          const newProfile = {
            ...state.profile,
            workExperience: state.profile.workExperience.filter((e) => e.id !== id),
          };
          return {
            profile: newProfile,
            completionPercentage: calculateProfileCompletion(newProfile),
          };
        });
      },

      updateWorkExperience: (id, updates) => {
        set((state) => {
          const newProfile = {
            ...state.profile,
            workExperience: state.profile.workExperience.map((e) =>
              e.id === id ? { ...e, ...updates } : e
            ),
          };
          return {
            profile: newProfile,
            completionPercentage: calculateProfileCompletion(newProfile),
          };
        });
      },

      addSkill: (skill) => {
        set((state) => {
          if (state.profile.skills.includes(skill)) return state;
          const newProfile = {
            ...state.profile,
            skills: [...state.profile.skills, skill],
          };
          return {
            profile: newProfile,
            completionPercentage: calculateProfileCompletion(newProfile),
          };
        });
      },

      removeSkill: (skill) => {
        set((state) => {
          const newProfile = {
            ...state.profile,
            skills: state.profile.skills.filter((s) => s !== skill),
          };
          return {
            profile: newProfile,
            completionPercentage: calculateProfileCompletion(newProfile),
          };
        });
      },

      setProfilePicture: (picture) => {
        set((state) => {
          const newProfile = { ...state.profile, profilePicture: picture };
          return {
            profile: newProfile,
            completionPercentage: calculateProfileCompletion(newProfile),
          };
        });
      },

      calculateCompletion: () => {
        return calculateProfileCompletion(get().profile);
      },

      getProfile: () => {
        return get().profile;
      },

      clearError: () => set({ error: null }),
    }),
    {
      name: 'profile-store',
    }
  )
);
