import axios from "axios";
import * as cheerio from "cheerio";
import { getDb } from "../db";
import { jobs } from "../../drizzle/schema";
import { eq } from "drizzle-orm";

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
 * DPSA (Government Jobs) Scraper
 * Crawls Department of Public Service and Administration job circulars
 */
export async function scrapeDPSAJobs(): Promise<ScrapedJob[]> {
  const jobs: ScrapedJob[] = [];

  try {
    // Fetch the main DPSA circular page
    const circularUrl = "https://www.dpsa.gov.za/newsroom/psvc/";
    const response = await axios.get(circularUrl, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
      timeout: 10000,
    });

    const $ = cheerio.load(response.data);

    // Extract latest circular links
    const latestCircularLink = $('a:contains("Circular 14")').first().attr("href");

    if (latestCircularLink) {
      // Fetch the latest circular page
      const circularResponse = await axios.get(latestCircularLink, {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        },
        timeout: 10000,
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
            const deptResponse = await axios.get(deptLink, {
              headers: {
                "User-Agent":
                  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
              },
              timeout: 10000,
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
                    employment_type: "Full-time",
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
            console.error(`Error scraping ${dept}:`, error);
          }
        }
      }
    }
  } catch (error) {
    console.error("Error scraping DPSA:", error);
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
    // Using Apify's PNet Scraper API would be ideal
    // For now, implementing basic web scraping
    const searchUrl = "https://www.pnet.co.za/";

    const response = await axios.get(searchUrl, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
      timeout: 10000,
    });

    const $ = cheerio.load(response.data);

    // Parse job listings
    $(".job-card, .job-listing").each((_i: number, elem: any) => {
      const $elem = $(elem);
      const title = $elem.find(".job-title, h2").text().trim();
      const company = $elem.find(".company-name, .company").text().trim();
      const location = $elem.find(".location, .job-location").text().trim();
      const salary = $elem.find(".salary, .job-salary").text().trim();
      const url = $elem.find("a").first().attr("href") || "";

      if (title && company) {
        const [salaryMin, salaryMax] = parseSalaryRange(salary);

        jobs.push({
          title,
          company,
          location: location || "South Africa",
          salary_min: salaryMin,
          salary_max: salaryMax,
          employment_type: "Full-time",
          description: `Job posting on PNet: ${title} at ${company}`,
          z83_required: false,
          government_job: false,
          url: url.startsWith("http") ? url : `https://www.pnet.co.za${url}`,
          posted_date: new Date(),
          source: "PNet",
          externalId: `pnet-${company}-${title.replace(/\s+/g, "-").toLowerCase()}`,
        });
      }
    });
  } catch (error) {
    console.error("Error scraping PNet:", error);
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

    const response = await axios.get(searchUrl, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
      timeout: 10000,
    });

    const $ = cheerio.load(response.data);

    // Parse job listings
    $(".job-item, .job-result, [data-job]").each((_i: number, elem: any) => {
      const $elem = $(elem);
      const title = $elem.find(".job-title, h3, .title").text().trim();
      const company = $elem.find(".company, .employer").text().trim();
      const location = $elem.find(".location, .job-location").text().trim();
      const salary = $elem.find(".salary, .job-salary").text().trim();
      const url = $elem.find("a").first().attr("href") || "";

      if (title && company) {
        const [salaryMin, salaryMax] = parseSalaryRange(salary);

        jobs.push({
          title,
          company,
          location: location || "South Africa",
          salary_min: salaryMin,
          salary_max: salaryMax,
          employment_type: "Full-time",
          description: `Job posting on CareerJunction: ${title} at ${company}`,
          z83_required: false,
          government_job: false,
          url: url.startsWith("http")
            ? url
            : `https://www.careerjunction.co.za${url}`,
          posted_date: new Date(),
          source: "CareerJunction",
          externalId: `cj-${company}-${title.replace(/\s+/g, "-").toLowerCase()}`,
        });
      }
    });
  } catch (error) {
    console.error("Error scraping CareerJunction:", error);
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
    // In production, use RapidAPI's Indeed API
    // For now, basic web scraping
    const searchUrl = "https://www.indeed.co.za/";

    const response = await axios.get(searchUrl, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
      timeout: 10000,
    });

    const $ = cheerio.load(response.data);

    // Parse job listings
    $(".job-card-container, .jobsearch-SerpJobCard").each((_i: number, elem: any) => {
      const $elem = $(elem);
      const title = $elem.find(".jobTitle, h2").text().trim();
      const company = $elem.find(".companyName, .company").text().trim();
      const location = $elem.find(".companyLocation, .location").text().trim();
      const salary = $elem.find(".salary-snippet, .salary").text().trim();
      const url = $elem.find("a").first().attr("href") || "";

      if (title && company) {
        const [salaryMin, salaryMax] = parseSalaryRange(salary);

        jobs.push({
          title,
          company,
          location: location || "South Africa",
          salary_min: salaryMin,
          salary_max: salaryMax,
          employment_type: "Full-time",
          description: `Job posting on Indeed: ${title} at ${company}`,
          z83_required: false,
          government_job: false,
          url: url.startsWith("http") ? url : `https://www.indeed.co.za${url}`,
          posted_date: new Date(),
          source: "Indeed",
          externalId: `indeed-${company}-${title.replace(/\s+/g, "-").toLowerCase()}`,
        });
      }
    });
  } catch (error) {
    console.error("Error scraping Indeed:", error);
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

    const response = await axios.get(searchUrl, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
      timeout: 10000,
    });

    const $ = cheerio.load(response.data);

    // Parse job listings
    $(".job-listing, .job-item, [data-job-id]").each((_i: number, elem: any) => {
      const $elem = $(elem);
      const title = $elem.find(".job-title, h3, .title").text().trim();
      const company = $elem.find(".company, .employer").text().trim();
      const location = $elem.find(".location, .job-location").text().trim();
      const salary = $elem.find(".salary, .job-salary").text().trim();
      const url = $elem.find("a").first().attr("href") || "";

      if (title && company) {
        const [salaryMin, salaryMax] = parseSalaryRange(salary);

        jobs.push({
          title,
          company,
          location: location || "South Africa",
          salary_min: salaryMin,
          salary_max: salaryMax,
          employment_type: "Full-time",
          description: `Job posting on Careers24: ${title} at ${company}`,
          z83_required: false,
          government_job: false,
          url: url.startsWith("http") ? url : `https://www.careers24.com${url}`,
          posted_date: new Date(),
          source: "Careers24",
          externalId: `c24-${company}-${title.replace(/\s+/g, "-").toLowerCase()}`,
        });
      }
    });
  } catch (error) {
    console.error("Error scraping Careers24:", error);
  }

  return jobs;
}

/**
 * Aggregate jobs from all sources
 */
export async function scrapeAllJobs(): Promise<ScrapedJob[]> {
  console.log("Starting job scraping from all sources...");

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
    `Scraped ${allJobs.length} jobs: DPSA=${dpsaJobs.length}, PNet=${pnetJobs.length}, CJ=${cjJobs.length}, Indeed=${indeedJobs.length}, C24=${c24Jobs.length}`
  );

  return allJobs;
}

/**
 * Deduplicate jobs by title, company, and location
 */
export function deduplicateJobs(jobs: ScrapedJob[]): ScrapedJob[] {
  const seen = new Map<string, ScrapedJob>();

  for (const job of jobs) {
    const key = `${job.title.toLowerCase()}-${job.company.toLowerCase()}-${job.location.toLowerCase()}`;
    const similarity = calculateSimilarity(
      key,
      Array.from(seen.keys()).join("|")
    );

    // If not similar to existing job, add it
    if (similarity < 0.8) {
      if (!seen.has(key)) {
        seen.set(key, job);
      }
    }
  }

  return Array.from(seen.values());
}

/**
 * Store scraped jobs in database
 */
export async function storeScrapedJobs(scrapedJobs: ScrapedJob[]): Promise<number> {
  let stored = 0;

  for (const job of scrapedJobs) {
    try {
      // Check if job already exists
      const database = await getDb();
      if (!database) {
        console.error("Database connection failed");
        continue;
      }

      // Check if job already exists by external URL
      const existing = await database
        .select()
        .from(jobs)
        .where(eq(jobs.externalUrl, job.url))
        .limit(1);

      if (!existing || existing.length === 0) {
        await database.insert(jobs).values({
          title: job.title,
          company: job.company,
          location: job.location,
          salaryMin: job.salary_min,
          salaryMax: job.salary_max,
          employmentType: job.employment_type,
          description: job.description,
          requirements: job.requirements ? JSON.stringify(job.requirements) : null,
          requiresZ83: job.z83_required || false,
          isGovernment: job.government_job || false,
          externalUrl: job.url,
          postedAt: job.posted_date || new Date(),
          source: job.source,
        });
        stored++;
      }
    } catch (error) {
      console.error(`Error storing job ${job.externalId}:`, error);
    }
  }

  console.log(`Stored ${stored} new jobs in database`);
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
 * Helper: Calculate string similarity (0-1)
 */
function calculateSimilarity(str1: string, str2: string): number {
  const longer = str1.length > str2.length ? str1 : str2;
  const shorter = str1.length > str2.length ? str2 : str1;

  if (longer.length === 0) return 1.0;

  const editDistance = getEditDistance(longer, shorter);
  return (longer.length - editDistance) / longer.length;
}

/**
 * Helper: Calculate Levenshtein distance
 */
function getEditDistance(s1: string, s2: string): number {
  const costs: number[] = [];

  for (let i = 0; i <= s1.length; i++) {
    let lastValue = i;
    for (let j = 0; j <= s2.length; j++) {
      if (i === 0) {
        costs[j] = j;
      } else if (j > 0) {
        let newValue = costs[j - 1];
        if (s1.charAt(i - 1) !== s2.charAt(j - 1)) {
          newValue = Math.min(Math.min(newValue, lastValue), costs[j]) + 1;
        }
        costs[j - 1] = lastValue;
        lastValue = newValue;
      }
    }
    if (i > 0) costs[s2.length] = lastValue;
  }

  return costs[s2.length];
}

/**
 * Main job ingestion function
 * Called by scheduled task
 */
export async function ingestJobs(): Promise<{
  scraped: number;
  deduplicated: number;
  stored: number;
}> {
  try {
    // Scrape all sources
    const scrapedJobs = await scrapeAllJobs();

    // Deduplicate
    const dedupedJobs = deduplicateJobs(scrapedJobs);

    // Store in database
    const stored = await storeScrapedJobs(dedupedJobs);

    return {
      scraped: scrapedJobs.length,
      deduplicated: dedupedJobs.length,
      stored,
    };
  } catch (error) {
    console.error("Error during job ingestion:", error);
    throw error;
  }
}
