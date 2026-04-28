import axios from "axios";
import * as cheerio from "cheerio";
import { getDb } from "../db";
import { jobs } from "../../drizzle/schema";
import { eq } from "drizzle-orm";
import { ENV } from "../_core/env";

/**
 * Comprehensive South African Job Scraper
 * Crawls multiple job portals and aggregates listings
 */

export interface ScrapedJob {
  title: string;
  company: string;
  location: string;
  salary_min?: number;
  salary_max?: number;
  employment_type?: string;
  description: string;
  requirements?: string;
  z83_required?: boolean;
  government_job?: boolean;
  url: string;
  posted_date?: Date;
  source: "DPSA" | "PNet" | "CareerJunction" | "Indeed" | "Careers24";
  externalId: string;
}

/**
 * Retry wrapper for network requests
 */
async function fetchWithRetry(
  url: string,
  options: any = {},
  retries: number = ENV.scraperRetries
): Promise<any> {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      return await axios.get(url, {
        timeout: ENV.scraperTimeout,
        ...options,
      });
    } catch (error) {
      if (attempt === retries) throw error;
      // Exponential backoff: 1s, 2s, 4s
      await new Promise((resolve) =>
        setTimeout(resolve, Math.pow(2, attempt - 1) * 1000)
      );
    }
  }
}

/**
 * DPSA (Government Jobs) Scraper
 * Crawls Department of Public Service and Administration job circulars
 */
export async function scrapeDPSAJobs(): Promise<ScrapedJob[]> {
  const jobs: ScrapedJob[] = [];

  try {
    // Fetch the main DPSA circular page
    const circularUrl = "https://www.dpsa.gov.za/newsroom/psvc/";
    const response = await fetchWithRetry(circularUrl, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
    });

    const $ = cheerio.load(response.data);

    // Extract latest circular links
    const latestCircularLink = $('a:contains("Circular 14")').first().attr("href");

    if (latestCircularLink) {
      // Fetch the latest circular page
      const circularResponse = await fetchWithRetry(latestCircularLink, {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        },
      });

      const $circular = cheerio.load(circularResponse.data);

      // Extract department links
      const departments = [
        "Agriculture",
        "Employment And Labour",
        "Higher Education And Training",
        "Transport",
        "Treasury",
        "Water And Sanitation",
      ];

      for (const dept of departments) {
        const deptLink = $circular(`a:contains("${dept}")`).first().attr("href");

        if (deptLink) {
          try {
            const deptResponse = await fetchWithRetry(deptLink, {
              headers: {
                "User-Agent":
                  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
              },
            });

            const $dept = cheerio.load(deptResponse.data);

            // Parse job listings from department page
            $dept("tr").each((_i: number, elem: any) => {
              const cells = $dept(elem).find("td");
              if (cells.length >= 4) {
                const title = $dept(cells[0]).text().trim();
                const salary = $dept(cells[1]).text().trim();
                const location = $dept(cells[2]).text().trim();
                const requirements = $dept(cells[3]).text().trim();

                if (title && title.length > 3) {
                  const [salaryMin, salaryMax] = parseSalaryRange(salary);

                  jobs.push({
                    title,
                    company: dept,
                    location: location || "South Africa",
                    salary_min: salaryMin,
                    salary_max: salaryMax,
                    employment_type: "FULLTIME",
                    description: `Government position in ${dept}. Requirements: ${requirements}`,
                    requirements,
                    z83_required: true,
                    government_job: true,
                    url: deptLink,
                    posted_date: new Date(),
                    source: "DPSA",
                    externalId: `dpsa-${dept}-${title.replace(/\s+/g, "-").toLowerCase()}`,
                  });
                }
              }
            });
          } catch (error) {
            console.error(`[DPSA] Error scraping ${dept}:`, error instanceof Error ? error.message : error);
          }
        }
      }
    }
  } catch (error) {
    console.error("[DPSA] Error:", error instanceof Error ? error.message : error);
  }

  return jobs;
}

/**
 * PNet Scraper
 * Crawls PNet job portal (South Africa's largest job board)
 */
export async function scrapePNetJobs(): Promise<ScrapedJob[]> {
  const jobs: ScrapedJob[] = [];

  try {
    const searchUrl = "https://www.pnet.co.za/";

    const response = await fetchWithRetry(searchUrl, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
    });

    const $ = cheerio.load(response.data);

    // Parse job listings - try multiple selectors for robustness
    $(".job-card, .job-listing, [data-job-id]").each((_i: number, elem: any) => {
      try {
        const $elem = $(elem);
        const title = $elem.find(".job-title, h2, .title").text().trim();
        const company = $elem.find(".company-name, .company, .employer").text().trim();
        const location = $elem.find(".location, .job-location, .city").text().trim();
        const salary = $elem.find(".salary, .job-salary, .price").text().trim();
        const url = $elem.find("a").first().attr("href") || "";
        const description = $elem.find(".description, .job-description, .summary").text().trim();

        if (title && company) {
          const [salaryMin, salaryMax] = parseSalaryRange(salary);

          jobs.push({
            title,
            company,
            location: location || "South Africa",
            salary_min: salaryMin,
            salary_max: salaryMax,
            employment_type: "FULLTIME",
            description: description || `Job posting on PNet: ${title} at ${company}`,
            z83_required: false,
            government_job: false,
            url: url.startsWith("http") ? url : `https://www.pnet.co.za${url}`,
            posted_date: new Date(),
            source: "PNet",
            externalId: `pnet-${company.replace(/\s+/g, "-").toLowerCase()}-${title.replace(/\s+/g, "-").toLowerCase()}`,
          });
        }
      } catch (e) {
        // Skip malformed entries
      }
    });
  } catch (error) {
    console.error("[PNet] Error:", error instanceof Error ? error.message : error);
  }

  return jobs;
}

/**
 * CareerJunction Scraper
 * Crawls CareerJunction job portal
 */
export async function scrapeCareerJunctionJobs(): Promise<ScrapedJob[]> {
  const jobs: ScrapedJob[] = [];

  try {
    const searchUrl = "https://www.careerjunction.co.za/";

    const response = await fetchWithRetry(searchUrl, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
    });

    const $ = cheerio.load(response.data);

    // Parse job listings - try multiple selectors
    $(".job-item, .job-result, [data-job], .job-card").each((_i: number, elem: any) => {
      try {
        const $elem = $(elem);
        const title = $elem.find(".job-title, h3, .title, h2").text().trim();
        const company = $elem.find(".company, .employer, .company-name").text().trim();
        const location = $elem.find(".location, .job-location, .city").text().trim();
        const salary = $elem.find(".salary, .job-salary, .price").text().trim();
        const url = $elem.find("a").first().attr("href") || "";
        const description = $elem.find(".description, .job-description, .summary").text().trim();

        if (title && company) {
          const [salaryMin, salaryMax] = parseSalaryRange(salary);

          jobs.push({
            title,
            company,
            location: location || "South Africa",
            salary_min: salaryMin,
            salary_max: salaryMax,
            employment_type: "FULLTIME",
            description: description || `Job posting on CareerJunction: ${title} at ${company}`,
            z83_required: false,
            government_job: false,
            url: url.startsWith("http")
              ? url
              : `https://www.careerjunction.co.za${url}`,
            posted_date: new Date(),
            source: "CareerJunction",
            externalId: `cj-${company.replace(/\s+/g, "-").toLowerCase()}-${title.replace(/\s+/g, "-").toLowerCase()}`,
          });
        }
      } catch (e) {
        // Skip malformed entries
      }
    });
  } catch (error) {
    console.error("[CareerJunction] Error:", error instanceof Error ? error.message : error);
  }

  return jobs;
}

/**
 * Indeed Scraper
 * Crawls Indeed job portal (would use RapidAPI in production)
 */
export async function scrapeIndeedJobs(): Promise<ScrapedJob[]> {
  const jobs: ScrapedJob[] = [];

  try {
    const searchUrl = "https://www.indeed.co.za/";

    const response = await fetchWithRetry(searchUrl, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
    });

    const $ = cheerio.load(response.data);

    // Parse job listings - try multiple selectors
    $(".job-card-container, .jobsearch-SerpJobCard, [data-job-id], .job-card").each((_i: number, elem: any) => {
      try {
        const $elem = $(elem);
        const title = $elem.find(".jobTitle, h2, .title").text().trim();
        const company = $elem.find(".companyName, .company, .employer").text().trim();
        const location = $elem.find(".companyLocation, .location, .city").text().trim();
        const salary = $elem.find(".salary-snippet, .salary, .price").text().trim();
        const url = $elem.find("a").first().attr("href") || "";
        const description = $elem.find(".description, .summary").text().trim();

        if (title && company) {
          const [salaryMin, salaryMax] = parseSalaryRange(salary);

          jobs.push({
            title,
            company,
            location: location || "South Africa",
            salary_min: salaryMin,
            salary_max: salaryMax,
            employment_type: "FULLTIME",
            description: description || `Job posting on Indeed: ${title} at ${company}`,
            z83_required: false,
            government_job: false,
            url: url.startsWith("http") ? url : `https://www.indeed.co.za${url}`,
            posted_date: new Date(),
            source: "Indeed",
            externalId: `indeed-${company.replace(/\s+/g, "-").toLowerCase()}-${title.replace(/\s+/g, "-").toLowerCase()}`,
          });
        }
      } catch (e) {
        // Skip malformed entries
      }
    });
  } catch (error) {
    console.error("[Indeed] Error:", error instanceof Error ? error.message : error);
  }

  return jobs;
}

/**
 * Careers24 Scraper
 * Crawls Careers24 job portal
 */
export async function scrapeCareers24Jobs(): Promise<ScrapedJob[]> {
  const jobs: ScrapedJob[] = [];

  try {
    const searchUrl = "https://www.careers24.com/";

    const response = await fetchWithRetry(searchUrl, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
    });

    const $ = cheerio.load(response.data);

    // Parse job listings - try multiple selectors
    $(".job-item, .job-result, [data-job], .job-card").each((_i: number, elem: any) => {
      try {
        const $elem = $(elem);
        const title = $elem.find(".job-title, h3, .title, h2").text().trim();
        const company = $elem.find(".company-name, .company, .employer").text().trim();
        const location = $elem.find(".location, .job-location, .city").text().trim();
        const salary = $elem.find(".salary, .job-salary, .price").text().trim();
        const url = $elem.find("a").first().attr("href") || "";
        const description = $elem.find(".description, .job-description, .summary").text().trim();

        if (title && company) {
          const [salaryMin, salaryMax] = parseSalaryRange(salary);

          jobs.push({
            title,
            company,
            location: location || "South Africa",
            salary_min: salaryMin,
            salary_max: salaryMax,
            employment_type: "FULLTIME",
            description: description || `Job posting on Careers24: ${title} at ${company}`,
            z83_required: false,
            government_job: false,
            url: url.startsWith("http") ? url : `https://www.careers24.com${url}`,
            posted_date: new Date(),
            source: "Careers24",
            externalId: `c24-${company.replace(/\s+/g, "-").toLowerCase()}-${title.replace(/\s+/g, "-").toLowerCase()}`,
          });
        }
      } catch (e) {
        // Skip malformed entries
      }
    });
  } catch (error) {
    console.error("[Careers24] Error:", error instanceof Error ? error.message : error);
  }

  return jobs;
}

/**
 * Aggregate jobs from all sources
 */
export async function scrapeAllJobs(): Promise<ScrapedJob[]> {
  console.log("[Scraper] Starting job scraping from all sources...");

  const [dpsaJobs, pnetJobs, cjJobs, indeedJobs, c24Jobs] = await Promise.all([
    scrapeDPSAJobs(),
    scrapePNetJobs(),
    scrapeCareerJunctionJobs(),
    scrapeIndeedJobs(),
    scrapeCareers24Jobs(),
  ]);

  const allJobs = [
    ...dpsaJobs,
    ...pnetJobs,
    ...cjJobs,
    ...indeedJobs,
    ...c24Jobs,
  ];

  console.log(
    `[Scraper] Scraped ${allJobs.length} jobs: DPSA=${dpsaJobs.length}, PNet=${pnetJobs.length}, CJ=${cjJobs.length}, Indeed=${indeedJobs.length}, C24=${c24Jobs.length}`
  );

  return allJobs;
}

/**
 * Improved deduplication: exact key matching
 */
export function deduplicateJobs(jobs: ScrapedJob[]): ScrapedJob[] {
  const seen = new Map<string, ScrapedJob>();

  for (const job of jobs) {
    // Use externalId as primary deduplication key
    if (!seen.has(job.externalId)) {
      seen.set(job.externalId, job);
    }
  }

  return Array.from(seen.values());
}

/**
 * Store scraped jobs in database
 */
export async function storeScrapedJobs(scrapedJobs: ScrapedJob[]): Promise<number> {
  let stored = 0;
  let duplicates = 0;

  for (const job of scrapedJobs) {
    try {
      // Check if job already exists
      const database = await getDb();
      if (!database) {
        console.error("[Scraper] Database connection failed");
        continue;
      }

      // Check if job already exists by externalId (unique identifier from source)
      const existing = await database
        .select()
        .from(jobs)
        .where(eq(jobs.externalId, job.externalId))
        .limit(1);

      if (!existing || existing.length === 0) {
        await database.insert(jobs).values({
          title: job.title,
          company: job.company,
          location: job.location,
          salaryMin: job.salary_min,
          salaryMax: job.salary_max,
          employmentType: job.employment_type || "FULLTIME",
          description: job.description,
          requirements: job.requirements ? JSON.stringify(job.requirements) : null,
          requiresZ83: job.z83_required || false,
          isGovernment: job.government_job || false,
          externalUrl: job.url,
          externalId: job.externalId,
          postedAt: job.posted_date || new Date(),
          source: job.source,
        });
        stored++;
      } else {
        duplicates++;
      }
    } catch (error) {
      console.error(`[Scraper] Error storing job ${job.externalId}:`, error instanceof Error ? error.message : error);
    }
  }

  console.log(
    `[Scraper] Stored ${stored} new jobs, skipped ${duplicates} duplicates`
  );
  return stored;
}

/**
 * Helper: Parse salary range from string
 */
function parseSalaryRange(
  salaryStr: string
): [number | undefined, number | undefined] {
  if (!salaryStr) return [undefined, undefined];

  const numbers = salaryStr.match(/\d+[\d,]*/g);
  if (!numbers || numbers.length === 0) return [undefined, undefined];

  const parsed = numbers.map((n) => parseInt(n.replace(/,/g, ""), 10));

  if (parsed.length === 1) {
    return [parsed[0], undefined];
  }

  return [Math.min(...parsed), Math.max(...parsed)];
}

/**
 * Main job ingestion function
 * Called by scheduled task or admin endpoint
 */
export async function ingestJobs(): Promise<{
  scraped: number;
  deduplicated: number;
  stored: number;
}> {
  try {
    console.log("[Scraper] Starting job ingestion process...");

    // Scrape all sources
    const scrapedJobs = await scrapeAllJobs();

    // Deduplicate
    const dedupedJobs = deduplicateJobs(scrapedJobs);

    // Store in database
    const stored = await storeScrapedJobs(dedupedJobs);

    console.log(
      `[Scraper] Ingestion complete: ${scrapedJobs.length} scraped, ${dedupedJobs.length} deduplicated, ${stored} stored`
    );

    return {
      scraped: scrapedJobs.length,
      deduplicated: dedupedJobs.length,
      stored,
    };
  } catch (error) {
    console.error("[Scraper] Error during job ingestion:", error instanceof Error ? error.message : error);
    throw error;
  }
}
