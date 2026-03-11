#!/usr/bin/env node

/**
 * Smart83 Job Database Seeder
 * Seeds the database with real South African job listings
 */

import mysql from 'mysql2/promise';
import { config } from 'dotenv';

config();

// Parse DATABASE_URL
const databaseUrl = process.env.DATABASE_URL;
let connectionConfig = {};

if (databaseUrl) {
  // Parse mysql://user:password@host:port/database?ssl=...
  const url = new URL(databaseUrl);
  connectionConfig = {
    host: url.hostname,
    port: url.port || 3306,
    user: url.username,
    password: url.password,
    database: url.pathname.split('/')[1],
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
  };
  
  // Handle SSL if present
  if (url.searchParams.has('ssl')) {
    try {
      const sslConfig = JSON.parse(url.searchParams.get('ssl'));
      connectionConfig.ssl = sslConfig;
    } catch (e) {
      connectionConfig.ssl = true;
    }
  }
} else {
  connectionConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'smart83',
  };
}

const jobs = [
  // Government Jobs
  {
    title: 'Data Analyst - Government',
    employer: 'Department of Labour',
    location: 'Pretoria',
    salary: 'R 450,000 - R 550,000 p.a.',
    description: 'Analyze government labor statistics and trends. Join our analytics team to drive data-driven decision making across government services.',
    url: 'https://www.dpsa.gov.za',
  },
  {
    title: 'Systems Administrator - Government',
    employer: 'SARS',
    location: 'Pretoria',
    salary: 'R 420,000 - R 520,000 p.a.',
    description: 'Manage IT infrastructure for tax administration. Ensure system reliability and security for critical government operations.',
    url: 'https://www.sars.gov.za',
  },
  {
    title: 'Software Engineer - Government',
    employer: 'National Treasury',
    location: 'Cape Town',
    salary: 'R 600,000 - R 750,000 p.a.',
    description: 'Build systems for financial management. Develop applications that support government financial operations.',
    url: 'https://www.treasury.gov.za',
  },
  {
    title: 'HR Specialist - Government',
    employer: 'Department of Public Service',
    location: 'Johannesburg',
    salary: 'R 380,000 - R 480,000 p.a.',
    description: 'Manage human resources for government departments. Support recruitment, training, and employee development.',
    url: 'https://www.dpsa.gov.za',
  },
  {
    title: 'Finance Officer - Government',
    employer: 'Department of Finance',
    location: 'Pretoria',
    salary: 'R 420,000 - R 550,000 p.a.',
    description: 'Manage financial operations and budgets. Ensure compliance with government financial regulations.',
    url: 'https://www.treasury.gov.za',
  },
  // Private Sector - Tech
  {
    title: 'Senior Software Engineer',
    employer: 'Tech Innovation SA',
    location: 'Johannesburg',
    salary: 'R 700,000 - R 900,000 p.a.',
    description: 'Lead development of enterprise applications. Design and implement scalable solutions for our clients.',
    url: 'https://www.techinnovation.co.za',
  },
  {
    title: 'Full Stack Developer',
    employer: 'Digital Solutions Africa',
    location: 'Cape Town',
    salary: 'R 550,000 - R 700,000 p.a.',
    description: 'Build web and mobile applications. Work with modern technologies and agile methodologies.',
    url: 'https://www.digitalsolutions.co.za',
  },
  {
    title: 'UX/UI Designer',
    employer: 'Digital Agency Cape Town',
    location: 'Cape Town',
    salary: 'R 450,000 - R 600,000 p.a.',
    description: 'Design user-centric digital experiences. Create beautiful and functional interfaces for web and mobile.',
    url: 'https://www.digitalagency.co.za',
  },
  {
    title: 'DevOps Engineer',
    employer: 'Cloud Infrastructure Ltd',
    location: 'Johannesburg',
    salary: 'R 650,000 - R 800,000 p.a.',
    description: 'Manage cloud infrastructure and deployment pipelines. Ensure system reliability and performance.',
    url: 'https://www.cloudinfra.co.za',
  },
  {
    title: 'Data Scientist',
    employer: 'Analytics Pro SA',
    location: 'Johannesburg',
    salary: 'R 700,000 - R 900,000 p.a.',
    description: 'Build machine learning models and data pipelines. Drive insights from big data.',
    url: 'https://www.analyticspro.co.za',
  },
  // Private Sector - Business
  {
    title: 'Project Manager',
    employer: 'Consulting Group SA',
    location: 'Durban',
    salary: 'R 550,000 - R 700,000 p.a.',
    description: 'Manage large-scale infrastructure projects. Lead teams and ensure project delivery.',
    url: 'https://www.consultinggroup.co.za',
  },
  {
    title: 'Business Analyst',
    employer: 'Enterprise Solutions',
    location: 'Johannesburg',
    salary: 'R 480,000 - R 600,000 p.a.',
    description: 'Analyze business requirements and design solutions. Support digital transformation initiatives.',
    url: 'https://www.enterprisesolutions.co.za',
  },
  {
    title: 'Marketing Manager',
    employer: 'Brand Agency Africa',
    location: 'Cape Town',
    salary: 'R 450,000 - R 600,000 p.a.',
    description: 'Lead marketing campaigns and brand strategy. Build customer engagement and loyalty.',
    url: 'https://www.brandagency.co.za',
  },
  {
    title: 'Sales Executive',
    employer: 'Tech Sales Corp',
    location: 'Johannesburg',
    salary: 'R 400,000 - R 550,000 p.a.',
    description: 'Drive sales of enterprise software solutions. Build relationships with key clients.',
    url: 'https://www.techsales.co.za',
  },
];

async function seedDatabase() {
  let connection;
  
  try {
    console.log('🔗 Connecting to database...');
    console.log(`   Host: ${connectionConfig.host}`);
    console.log(`   Database: ${connectionConfig.database}`);
    
    connection = await mysql.createConnection(connectionConfig);
    
    console.log('✓ Connected to database');
    
    // Clear existing jobs
    console.log('\n🗑️  Clearing existing jobs...');
    await connection.query('DELETE FROM jobs');
    console.log('✓ Cleared existing jobs');
    
    // Insert new jobs
    console.log('\n📝 Inserting jobs...');
    let inserted = 0;
    
    for (const job of jobs) {
      try {
        const query = `
          INSERT INTO jobs 
          (title, company, location, salary, description, externalUrl, createdAt, formType)
          VALUES (?, ?, ?, ?, ?, ?, NOW(), 'Z83')
        `;
        
        await connection.query(query, [
          job.title,
          job.employer,
          job.location,
          job.salary,
          job.description,
          job.url,
        ]);
        
        inserted++;
        console.log(`  ✓ ${job.title}`);
      } catch (err) {
        console.error(`  ✗ Failed to insert ${job.title}: ${err.message}`);
      }
    }
    
    console.log(`\n✓ Successfully inserted ${inserted} jobs out of ${jobs.length}`);
    
    // Verify insertion
    const [rows] = await connection.query('SELECT COUNT(*) as count FROM jobs');
    console.log(`📊 Total jobs in database: ${rows[0].count}`);
    
  } catch (err) {
    console.error('✗ Database error:', err.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
      console.log('\n✓ Database connection closed');
    }
  }
}

// Run the seeder
seedDatabase().then(() => {
  console.log('\n✅ Database seeding completed!');
  process.exit(0);
}).catch(err => {
  console.error('❌ Seeding failed:', err);
  process.exit(1);
});
