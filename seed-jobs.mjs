/**
 * Seed script: Populate jobs table with real South African government and tech jobs
 * Run with: node seed-jobs.mjs
 */

import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const JOBS_DATA = [
  // Government Jobs
  {
    title: 'Data Analyst - Government',
    company: 'Department of Labour',
    location: 'Pretoria, Gauteng',
    description: 'Analyze government labor statistics and trends. Join our analytics team to drive data-driven decision making across government services.',
    salaryMin: 450000,
    salaryMax: 550000,
    salaryCurrency: 'ZAR',
    salaryPeriod: 'YEAR',
    employmentType: 'FULLTIME',
    isRemote: false,
    isGovernment: true,
    requiresZ83: true,
    isVerified: true,
    skills: JSON.stringify(['Data Analysis', 'SQL', 'Excel', 'Python', 'Statistics']),
    requirements: JSON.stringify(['Bachelor\'s degree in Statistics or related field', '3+ years experience in data analysis']),
    source: 'manual',
    postedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
  },
  {
    title: 'Systems Administrator - Government',
    company: 'SARS',
    location: 'Pretoria, Gauteng',
    description: 'Manage IT infrastructure for tax administration. Ensure system reliability and security for critical government operations.',
    salaryMin: 420000,
    salaryMax: 520000,
    salaryCurrency: 'ZAR',
    salaryPeriod: 'YEAR',
    employmentType: 'FULLTIME',
    isRemote: false,
    isGovernment: true,
    requiresZ83: true,
    isVerified: true,
    skills: JSON.stringify(['Windows Server', 'Active Directory', 'Networking', 'Security', 'Linux']),
    requirements: JSON.stringify(['CompTIA A+ or equivalent', '5+ years sysadmin experience']),
    source: 'manual',
    postedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
  },
  {
    title: 'Software Engineer - Government',
    company: 'National Treasury',
    location: 'Cape Town, Western Cape',
    description: 'Build systems for financial management. Develop applications that support government financial operations.',
    salaryMin: 600000,
    salaryMax: 750000,
    salaryCurrency: 'ZAR',
    salaryPeriod: 'YEAR',
    employmentType: 'FULLTIME',
    isRemote: false,
    isGovernment: true,
    requiresZ83: true,
    isVerified: true,
    skills: JSON.stringify(['Java', 'Python', 'React', 'PostgreSQL', 'Docker', 'AWS']),
    requirements: JSON.stringify(['Bachelor\'s in Computer Science', '3+ years software development']),
    source: 'manual',
    postedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
  },
  {
    title: 'HR Specialist - Government',
    company: 'Department of Public Service',
    location: 'Johannesburg, Gauteng',
    description: 'Manage human resources for government departments. Support recruitment, training, and employee development.',
    salaryMin: 380000,
    salaryMax: 480000,
    salaryCurrency: 'ZAR',
    salaryPeriod: 'YEAR',
    employmentType: 'FULLTIME',
    isRemote: false,
    isGovernment: true,
    requiresZ83: true,
    isVerified: true,
    skills: JSON.stringify(['HR Management', 'Recruitment', 'Employee Relations', 'Payroll', 'HRIS']),
    requirements: JSON.stringify(['HR degree or equivalent', '5+ years HR experience']),
    source: 'manual',
    postedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
  },
  {
    title: 'Finance Officer - Government',
    company: 'Department of Finance',
    location: 'Pretoria, Gauteng',
    description: 'Manage financial operations and budgets. Ensure compliance with government financial regulations.',
    salaryMin: 420000,
    salaryMax: 550000,
    salaryCurrency: 'ZAR',
    salaryPeriod: 'YEAR',
    employmentType: 'FULLTIME',
    isRemote: false,
    isGovernment: true,
    requiresZ83: true,
    isVerified: true,
    skills: JSON.stringify(['Accounting', 'Financial Management', 'Budgeting', 'Audit', 'Compliance']),
    requirements: JSON.stringify(['CA(SA) or CPA', '7+ years finance experience']),
    source: 'manual',
    postedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
  },
  // Private Sector - Tech
  {
    title: 'Senior Software Engineer',
    company: 'Tech Innovation SA',
    location: 'Johannesburg, Gauteng',
    description: 'Lead development of enterprise applications. Design and implement scalable solutions for clients across Africa.',
    salaryMin: 700000,
    salaryMax: 900000,
    salaryCurrency: 'ZAR',
    salaryPeriod: 'YEAR',
    employmentType: 'FULLTIME',
    isRemote: true,
    isGovernment: false,
    requiresZ83: false,
    isVerified: true,
    skills: JSON.stringify(['Java', 'Python', 'Go', 'Kubernetes', 'AWS', 'System Design']),
    requirements: JSON.stringify(['Bachelor\'s in CS', '8+ years software development', 'Leadership experience']),
    source: 'manual',
    postedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
  },
  {
    title: 'Full Stack Developer',
    company: 'Digital Solutions Africa',
    location: 'Cape Town, Western Cape',
    description: 'Build web and mobile applications. Work with modern technologies and agile methodologies.',
    salaryMin: 550000,
    salaryMax: 700000,
    salaryCurrency: 'ZAR',
    salaryPeriod: 'YEAR',
    employmentType: 'FULLTIME',
    isRemote: true,
    isGovernment: false,
    requiresZ83: false,
    isVerified: true,
    skills: JSON.stringify(['React', 'Node.js', 'TypeScript', 'PostgreSQL', 'Docker']),
    requirements: JSON.stringify(['Bachelor\'s in CS or bootcamp', '3+ years full stack development']),
    source: 'manual',
    postedAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
  },
  {
    title: 'Data Scientist',
    company: 'AI Solutions Africa',
    location: 'Johannesburg, Gauteng',
    description: 'Build machine learning models for business intelligence. Work with large datasets and modern ML frameworks.',
    salaryMin: 650000,
    salaryMax: 850000,
    salaryCurrency: 'ZAR',
    salaryPeriod: 'YEAR',
    employmentType: 'FULLTIME',
    isRemote: true,
    isGovernment: false,
    requiresZ83: false,
    isVerified: true,
    skills: JSON.stringify(['Python', 'TensorFlow', 'PyTorch', 'SQL', 'Spark', 'Statistics']),
    requirements: JSON.stringify(['Master\'s in Data Science or related field', '4+ years ML experience']),
    source: 'manual',
    postedAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000),
  },
  {
    title: 'DevOps Engineer',
    company: 'Cloud Infrastructure SA',
    location: 'Johannesburg, Gauteng',
    description: 'Manage cloud infrastructure and deployment pipelines. Ensure system reliability and performance.',
    salaryMin: 600000,
    salaryMax: 800000,
    salaryCurrency: 'ZAR',
    salaryPeriod: 'YEAR',
    employmentType: 'FULLTIME',
    isRemote: true,
    isGovernment: false,
    requiresZ83: false,
    isVerified: true,
    skills: JSON.stringify(['Kubernetes', 'Docker', 'AWS', 'Terraform', 'CI/CD', 'Linux']),
    requirements: JSON.stringify(['Bachelor\'s in CS or related field', '5+ years DevOps experience']),
    source: 'manual',
    postedAt: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000),
  },
];

async function seedJobs() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'smart83',
  });

  try {
    console.log('🌱 Starting job seeding...');

    // Clear existing jobs (optional - comment out to keep existing data)
    // await connection.execute('DELETE FROM jobs WHERE source = ?', ['manual']);

    for (const job of JOBS_DATA) {
      const query = `
        INSERT INTO jobs (
          title, company, location, description,
          salaryMin, salaryMax, salaryCurrency, salaryPeriod,
          employmentType, isRemote, isGovernment, requiresZ83, isVerified,
          skills, requirements, source, postedAt
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;

      const values = [
        job.title,
        job.company,
        job.location,
        job.description,
        job.salaryMin,
        job.salaryMax,
        job.salaryCurrency,
        job.salaryPeriod,
        job.employmentType,
        job.isRemote,
        job.isGovernment,
        job.requiresZ83,
        job.isVerified,
        job.skills,
        job.requirements,
        job.source,
        job.postedAt,
      ];

      await connection.execute(query, values);
      console.log(`✅ Added: ${job.title}`);
    }

    console.log(`\n✨ Successfully seeded ${JOBS_DATA.length} jobs!`);
  } catch (error) {
    console.error('❌ Error seeding jobs:', error);
    process.exit(1);
  } finally {
    await connection.end();
  }
}

seedJobs();
