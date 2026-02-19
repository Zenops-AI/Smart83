/**
 * AI Career Suggestion Service
 * Analyzes user profile and swipe history to provide personalized job recommendations.
 */

import { mockApiClient } from './mockApiClient';
import type { Job } from '../types/api';

export interface CareerInsight {
  type: 'MATCH' | 'SKILL_GAP' | 'OPPORTUNITY';
  title: string;
  description: string;
  confidence: number;
}

class AiSuggestionsService {
  /**
   * Get personalized job recommendations based on user profile
   */
  async getRecommendations(userId: string): Promise<Job[]> {
    // In a real app, this would call an LLM or a recommendation engine
    // For now, we simulate AI logic by filtering the feed based on "relevance"
    const response = await mockApiClient.getJobFeed(20);
    
    // Simulate AI sorting (e.g., jobs matching user's city or skills)
    return response.jobs.sort(() => Math.random() - 0.5).slice(0, 5);
  }

  /**
   * Generate career insights for the user
   */
  async getCareerInsights(userId: string): Promise<CareerInsight[]> {
    return [
      {
        type: 'MATCH',
        title: 'High Compatibility',
        description: 'Your experience with Z83 forms makes you a strong candidate for Department of Health roles.',
        confidence: 0.92,
      },
      {
        type: 'SKILL_GAP',
        title: 'Skill Opportunity',
        description: 'Adding "Project Management" to your profile could unlock 15% more high-salary roles in your area.',
        confidence: 0.85,
      },
      {
        type: 'OPPORTUNITY',
        title: 'Trending in Gauteng',
        description: 'Administrative roles are seeing a 20% increase in response rates this week.',
        confidence: 0.78,
      },
    ];
  }
}

export const aiSuggestions = new AiSuggestionsService();
