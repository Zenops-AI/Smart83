/**
 * AI Interview Preparation Service
 * Generates mock questions and provides feedback based on job descriptions.
 */

import { mockApiClient } from './mockApiClient';

export interface InterviewQuestion {
  id: string;
  question: string;
  category: 'TECHNICAL' | 'BEHAVIORAL' | 'SITUATIONAL';
  tips: string;
}

export interface InterviewFeedback {
  score: number;
  strengths: string[];
  improvements: string[];
  sampleAnswer: string;
}

class InterviewPrepService {
  /**
   * Generate mock interview questions for a specific job
   */
  async generateQuestions(jobId: string): Promise<InterviewQuestion[]> {
    // In a real app, this would call an LLM with the job description
    return [
      {
        id: 'q1',
        question: 'Can you describe your experience with government administrative procedures?',
        category: 'TECHNICAL',
        tips: 'Focus on your familiarity with Z83 forms and departmental protocols.',
      },
      {
        id: 'q2',
        question: 'Tell us about a time you had to handle a difficult citizen or stakeholder.',
        category: 'BEHAVIORAL',
        tips: 'Use the STAR method: Situation, Task, Action, Result.',
      },
      {
        id: 'q3',
        question: 'How do you prioritize tasks when faced with multiple urgent deadlines?',
        category: 'SITUATIONAL',
        tips: 'Mention specific tools or methodologies you use for time management.',
      },
    ];
  }

  /**
   * Analyze a user's answer and provide AI feedback
   */
  async analyzeAnswer(questionId: string, answerText: string): Promise<InterviewFeedback> {
    // Simulate AI analysis delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    return {
      score: 85,
      strengths: [
        'Clear and concise communication',
        'Good use of specific examples',
        'Aligned with public service values',
      ],
      improvements: [
        'Could provide more detail on the "Result" part of your example',
        'Try to mention specific software tools you used',
      ],
      sampleAnswer: 'In my previous role at the Department of Home Affairs, I managed a high volume of Z83 applications by implementing a digital tracking sheet, which reduced processing time by 20%...',
    };
  }
}

export const interviewPrep = new InterviewPrepService();
