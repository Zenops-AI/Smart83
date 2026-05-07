/**
 * Tests for Profile Store
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { useProfileStore } from './profileStore';

describe('Profile Store', () => {
  beforeEach(() => {
    localStorage.clear();
    useProfileStore.setState({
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
    });
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should initialize with empty profile', () => {
    const state = useProfileStore.getState();
    expect(state.profile.firstName).toBe('');
    expect(state.completionPercentage).toBe(0);
  });

  it('should update profile', () => {
    const store = useProfileStore.getState();
    store.updateProfile({
      firstName: 'John',
      lastName: 'Doe',
      email: 'john@example.com',
    });

    const state = useProfileStore.getState();
    expect(state.profile.firstName).toBe('John');
    expect(state.profile.lastName).toBe('Doe');
    expect(state.profile.email).toBe('john@example.com');
  });

  it('should calculate completion percentage', () => {
    const store = useProfileStore.getState();
    store.updateProfile({
      firstName: 'John',
      lastName: 'Doe',
      email: 'john@example.com',
      phone: '+27123456789',
    });

    const state = useProfileStore.getState();
    expect(state.completionPercentage).toBeGreaterThan(0);
  });

  it('should add education', () => {
    const store = useProfileStore.getState();
    const education = {
      id: 'edu_1',
      institution: 'University of Cape Town',
      degree: 'Bachelor of Science',
      field: 'Computer Science',
      startYear: 2015,
      endYear: 2019,
    };

    store.addEducation(education);

    const state = useProfileStore.getState();
    expect(state.profile.education.length).toBe(1);
    expect(state.profile.education[0]).toEqual(education);
    expect(state.completionPercentage).toBeGreaterThan(0);
  });

  it('should remove education', () => {
    const store = useProfileStore.getState();
    const education = {
      id: 'edu_1',
      institution: 'University of Cape Town',
      degree: 'Bachelor of Science',
      field: 'Computer Science',
      startYear: 2015,
      endYear: 2019,
    };

    store.addEducation(education);
    let state = useProfileStore.getState();
    expect(state.profile.education.length).toBe(1);

    store.removeEducation('edu_1');
    state = useProfileStore.getState();
    expect(state.profile.education.length).toBe(0);
  });

  it('should update education', () => {
    const store = useProfileStore.getState();
    const education = {
      id: 'edu_1',
      institution: 'University of Cape Town',
      degree: 'Bachelor of Science',
      field: 'Computer Science',
      startYear: 2015,
      endYear: 2019,
    };

    store.addEducation(education);
    store.updateEducation('edu_1', {
      degree: 'Master of Science',
    });

    const state = useProfileStore.getState();
    expect(state.profile.education[0].degree).toBe('Master of Science');
  });

  it('should add work experience', () => {
    const store = useProfileStore.getState();
    const experience = {
      id: 'work_1',
      company: 'Tech Corp',
      position: 'Software Engineer',
      startDate: '2019-01-01',
      description: 'Developed web applications',
    };

    store.addWorkExperience(experience);

    const state = useProfileStore.getState();
    expect(state.profile.workExperience.length).toBe(1);
    expect(state.profile.workExperience[0]).toEqual(experience);
  });

  it('should remove work experience', () => {
    const store = useProfileStore.getState();
    const experience = {
      id: 'work_1',
      company: 'Tech Corp',
      position: 'Software Engineer',
      startDate: '2019-01-01',
      description: 'Developed web applications',
    };

    store.addWorkExperience(experience);
    store.removeWorkExperience('work_1');

    const state = useProfileStore.getState();
    expect(state.profile.workExperience.length).toBe(0);
  });

  it('should add skill', () => {
    const store = useProfileStore.getState();
    store.addSkill('JavaScript');
    store.addSkill('React');

    const state = useProfileStore.getState();
    expect(state.profile.skills.length).toBe(2);
    expect(state.profile.skills).toContain('JavaScript');
    expect(state.profile.skills).toContain('React');
  });

  it('should not add duplicate skills', () => {
    const store = useProfileStore.getState();
    store.addSkill('JavaScript');
    store.addSkill('JavaScript');

    const state = useProfileStore.getState();
    expect(state.profile.skills.length).toBe(1);
  });

  it('should remove skill', () => {
    const store = useProfileStore.getState();
    store.addSkill('JavaScript');
    store.addSkill('React');

    store.removeSkill('JavaScript');

    const state = useProfileStore.getState();
    expect(state.profile.skills.length).toBe(1);
    expect(state.profile.skills).toContain('React');
  });

  it('should set profile picture', () => {
    const store = useProfileStore.getState();
    store.setProfilePicture('https://example.com/profile.jpg');

    const state = useProfileStore.getState();
    expect(state.profile.profilePicture).toBe('https://example.com/profile.jpg');
  });

  it('should calculate completion with full profile', () => {
    const store = useProfileStore.getState();

    store.updateProfile({
      firstName: 'John',
      lastName: 'Doe',
      email: 'john@example.com',
      phone: '+27123456789',
      bio: 'Software engineer',
      profilePicture: 'https://example.com/profile.jpg',
    });

    store.addEducation({
      id: 'edu_1',
      institution: 'UCT',
      degree: 'BSc',
      field: 'CS',
      startYear: 2015,
      endYear: 2019,
    });

    store.addWorkExperience({
      id: 'work_1',
      company: 'Tech Corp',
      position: 'Engineer',
      startDate: '2019-01-01',
      description: 'Work',
    });

    store.addSkill('JavaScript');

    const state = useProfileStore.getState();
    expect(state.completionPercentage).toBe(100);
  });

  it('should get profile', () => {
    const store = useProfileStore.getState();
    store.updateProfile({
      firstName: 'John',
      lastName: 'Doe',
    });

    const profile = store.getProfile();
    expect(profile.firstName).toBe('John');
    expect(profile.lastName).toBe('Doe');
  });

  it('should clear error', () => {
    const store = useProfileStore.getState();
    useProfileStore.setState({ error: 'Test error' });
    store.clearError();
    const state = useProfileStore.getState();
    expect(state.error).toBeNull();
  });
});
