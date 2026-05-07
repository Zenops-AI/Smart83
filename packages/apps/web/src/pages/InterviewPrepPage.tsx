/**
 * InterviewPrepPage Component
 * Interview preparation resources and tips
 */

import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BookOpen, Lightbulb, Video, FileText, CheckCircle } from 'lucide-react';

interface InterviewTip {
  id: string;
  title: string;
  description: string;
  category: 'general' | 'technical' | 'behavioral';
  icon: React.ReactNode;
}

const INTERVIEW_TIPS: InterviewTip[] = [
  {
    id: '1',
    title: 'Research the Company',
    description: 'Learn about the company\'s mission, values, recent news, and culture before the interview.',
    category: 'general',
    icon: <BookOpen className="h-5 w-5" />,
  },
  {
    id: '2',
    title: 'Practice Common Questions',
    description: 'Prepare answers for common questions like "Tell me about yourself" and "Why do you want this job?"',
    category: 'general',
    icon: <Lightbulb className="h-5 w-5" />,
  },
  {
    id: '3',
    title: 'Use the STAR Method',
    description: 'For behavioral questions, use Situation, Task, Action, Result to structure your answers.',
    category: 'behavioral',
    icon: <CheckCircle className="h-5 w-5" />,
  },
  {
    id: '4',
    title: 'Prepare Technical Examples',
    description: 'Have specific examples ready that demonstrate your technical skills and problem-solving abilities.',
    category: 'technical',
    icon: <FileText className="h-5 w-5" />,
  },
  {
    id: '5',
    title: 'Dress Professionally',
    description: 'Dress appropriately for the role and company culture. When in doubt, err on the side of formality.',
    category: 'general',
    icon: <Lightbulb className="h-5 w-5" />,
  },
  {
    id: '6',
    title: 'Prepare Questions',
    description: 'Ask thoughtful questions about the role, team, and company to show genuine interest.',
    category: 'general',
    icon: <BookOpen className="h-5 w-5" />,
  },
];

export function InterviewPrepPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Interview Preparation</h1>
          <p className="text-slate-600">Get ready for your next interview with these tips and resources</p>
        </div>

        {/* Quick Tips */}
        <Card className="p-6 mb-8 bg-gradient-to-r from-blue-50 to-blue-100 border-blue-200">
          <div className="flex items-start gap-4">
            <Video className="h-8 w-8 text-blue-600 flex-shrink-0 mt-1" />
            <div>
              <h2 className="text-xl font-bold text-blue-900 mb-2">Before Your Interview</h2>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>✓ Confirm the date, time, and location</li>
                <li>✓ Test your internet connection (for virtual interviews)</li>
                <li>✓ Prepare your documents and portfolio</li>
                <li>✓ Get a good night's sleep</li>
              </ul>
            </div>
          </div>
        </Card>

        {/* Interview Tips Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          {INTERVIEW_TIPS.map((tip) => (
            <Card key={tip.id} className="p-4">
              <div className="flex items-start gap-3">
                <div className={`p-2 rounded-lg ${
                  tip.category === 'technical'
                    ? 'bg-purple-100 text-purple-600'
                    : tip.category === 'behavioral'
                    ? 'bg-green-100 text-green-600'
                    : 'bg-blue-100 text-blue-600'
                }`}>
                  {tip.icon}
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-slate-900">{tip.title}</h3>
                  <p className="text-sm text-slate-600 mt-1">{tip.description}</p>
                  <span className="inline-block mt-2 px-2 py-1 text-xs font-medium rounded-full" style={{
                    backgroundColor: tip.category === 'technical' ? '#f3e8ff' : tip.category === 'behavioral' ? '#f0fdf4' : '#eff6ff',
                    color: tip.category === 'technical' ? '#7c3aed' : tip.category === 'behavioral' ? '#16a34a' : '#0284c7',
                  }}>
                    {tip.category.charAt(0).toUpperCase() + tip.category.slice(1)}
                  </span>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* During Interview */}
        <Card className="p-6 mb-8">
          <h2 className="text-2xl font-bold text-slate-900 mb-4">During Your Interview</h2>
          <div className="space-y-4">
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center font-bold">1</div>
              <div>
                <h3 className="font-semibold text-slate-900">Arrive Early</h3>
                <p className="text-sm text-slate-600">Arrive 10-15 minutes early to show punctuality and professionalism.</p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center font-bold">2</div>
              <div>
                <h3 className="font-semibold text-slate-900">Make a Good First Impression</h3>
                <p className="text-sm text-slate-600">Offer a firm handshake, maintain eye contact, and smile genuinely.</p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center font-bold">3</div>
              <div>
                <h3 className="font-semibold text-slate-900">Listen Carefully</h3>
                <p className="text-sm text-slate-600">Listen to each question fully before answering. Take a moment to think.</p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center font-bold">4</div>
              <div>
                <h3 className="font-semibold text-slate-900">Be Enthusiastic</h3>
                <p className="text-sm text-slate-600">Show genuine interest in the role and company through your tone and body language.</p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center font-bold">5</div>
              <div>
                <h3 className="font-semibold text-slate-900">Ask Questions</h3>
                <p className="text-sm text-slate-600">Ask thoughtful questions about the role, team dynamics, and company culture.</p>
              </div>
            </div>
          </div>
        </Card>

        {/* After Interview */}
        <Card className="p-6 bg-green-50 border-green-200">
          <h2 className="text-2xl font-bold text-green-900 mb-4">After Your Interview</h2>
          <ul className="text-sm text-green-800 space-y-2">
            <li>✓ Send a thank you email within 24 hours</li>
            <li>✓ Mention specific points from the conversation</li>
            <li>✓ Reiterate your interest in the position</li>
            <li>✓ Keep track of follow-up dates</li>
            <li>✓ Continue applying to other positions</li>
          </ul>
        </Card>

        {/* Resources */}
        <div className="mt-8 text-center">
          <Button className="bg-amber-600 hover:bg-amber-700 text-white">
            <BookOpen className="mr-2 h-4 w-4" />
            View More Resources
          </Button>
        </div>
      </div>
    </div>
  );
}

export default InterviewPrepPage;
