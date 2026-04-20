/**
 * AI Career Suggestions Service
 * Provides personalized job recommendations based on user profile and application history
 */

import { invokeLLM } from "../_core/llm";
import { getUserApplications, getUserDocuments, getJobs } from "../db";

export interface JobMatch {
  jobId: number;
  title: string;
  company: string;
  matchScore: number;
  reasoning: string;
  suggestedNextSteps: string[];
}

/**
 * Generate AI-powered job suggestions for a user
 */
export async function generateJobSuggestions(
  userId: number,
  userProfile: {
    name?: string;
    location?: string;
    idNumber?: string;
    profileData?: any;
  },
  limit: number = 5
): Promise<JobMatch[]> {
  try {
    // Fetch user's application history
    const applications = await getUserApplications(userId);
    const documents = await getUserDocuments(userId);
    const availableJobs = await getJobs(50, 0);

    // Build context for LLM
    const applicationHistory = applications.map(app => ({
      jobId: app.jobId,
      status: app.status,
      appliedAt: app.appliedAt,
    }));

    const documentTypes = documents.map(doc => doc.type);

    // Call LLM for suggestions
    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content: `You are a career advisor helping match job seekers with opportunities. 
          Analyze the user's profile and application history, then suggest the best job matches from the available positions.
          Return a JSON array with job matches, each containing: jobId, matchScore (0-100), reasoning, and suggestedNextSteps array.`,
        },
        {
          role: "user",
          content: `User Profile:
          Name: ${userProfile.name || "Not provided"}
          Location: ${userProfile.location || "Not provided"}
          Available Documents: ${documentTypes.join(", ") || "None"}
          
          Application History: ${applicationHistory.length} applications
          Recent Applications: ${applicationHistory
            .slice(-5)
            .map(a => `Job ${a.jobId} (${a.status})`)
            .join(", ")}
          
          Available Jobs:
          ${availableJobs.map(job => `- ID: ${job.id}, Title: ${job.title}, Company: ${job.company}, Location: ${job.location}`).join("\n")}
          
          Please suggest the top ${limit} jobs that best match this user's profile and experience.`,
        },
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "job_matches",
          strict: true,
          schema: {
            type: "object",
            properties: {
              matches: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    jobId: { type: "number" },
                    matchScore: { type: "number" },
                    reasoning: { type: "string" },
                    suggestedNextSteps: {
                      type: "array",
                      items: { type: "string" },
                    },
                  },
                  required: [
                    "jobId",
                    "matchScore",
                    "reasoning",
                    "suggestedNextSteps",
                  ],
                  additionalProperties: false,
                },
              },
            },
            required: ["matches"],
            additionalProperties: false,
          },
        },
      },
    });

    // Parse LLM response
    const content = response.choices[0]?.message.content;
    if (!content) throw new Error("No response from LLM");

    const contentStr =
      typeof content === "string" ? content : JSON.stringify(content);
    const parsed = JSON.parse(contentStr);
    const matches = parsed.matches || [];

    // Enrich with job details
    return matches
      .map((match: any) => {
        const job = availableJobs.find(j => j.id === match.jobId);
        return {
          jobId: match.jobId,
          title: job?.title || "Unknown",
          company: job?.company || "Unknown",
          matchScore: match.matchScore,
          reasoning: match.reasoning,
          suggestedNextSteps: match.suggestedNextSteps || [],
        };
      })
      .sort((a: JobMatch, b: JobMatch) => b.matchScore - a.matchScore)
      .slice(0, limit);
  } catch (error) {
    return [];
  }
}

/**
 * Analyze user's application patterns and provide insights
 */
export async function analyzeApplicationPatterns(userId: number): Promise<{
  totalApplications: number;
  successRate: number;
  preferredIndustries: string[];
  insights: string[];
}> {
  try {
    const applications = await getUserApplications(userId);
    const jobs = await getJobs(100, 0);

    const totalApplications = applications.length;
    const accepted = applications.filter(a => a.status === "accepted").length;
    const successRate =
      totalApplications > 0 ? (accepted / totalApplications) * 100 : 0;

    // Analyze industry preferences
    const appliedJobs = applications
      .map(app => jobs.find(j => j.id === app.jobId))
      .filter(Boolean);

    const companies = appliedJobs
      .map(j => j?.company)
      .filter(Boolean) as string[];
    const preferredIndustries = Array.from(new Set(companies)).slice(0, 5);

    // Generate insights
    const insights: string[] = [];
    if (successRate > 50) {
      insights.push(
        "You have a strong acceptance rate. Keep applying to similar positions!"
      );
    }
    if (applications.length < 5) {
      insights.push(
        "Consider applying to more positions to increase your chances."
      );
    }
    if (preferredIndustries.length > 0) {
      insights.push(
        `You frequently apply to ${preferredIndustries[0]} positions.`
      );
    }

    return {
      totalApplications,
      successRate: Math.round(successRate * 100) / 100,
      preferredIndustries,
      insights,
    };
  } catch (error) {
    return {
      totalApplications: 0,
      successRate: 0,
      preferredIndustries: [],
      insights: [],
    };
  }
}
