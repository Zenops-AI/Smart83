#!/usr/bin/env python3
"""
Smart83 South African Job Scraper
Crawls multiple South African job boards and stores jobs in the database
"""

import requests
import json
import logging
from datetime import datetime, timedelta
from typing import List, Dict, Any
from bs4 import BeautifulSoup
import mysql.connector
from mysql.connector import Error
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='[%(asctime)s] [%(levelname)s] %(message)s'
)
logger = logging.getLogger(__name__)

class SAJobScraper:
    """Scrapes jobs from South African job boards"""
    
    def __init__(self):
        self.jobs = []
        self.db_connection = None
        self.setup_database()
    
    def setup_database(self):
        """Connect to MySQL database"""
        try:
            self.db_connection = mysql.connector.connect(
                host=os.getenv('DB_HOST', 'localhost'),
                user=os.getenv('DB_USER', 'root'),
                password=os.getenv('DB_PASSWORD', ''),
                database=os.getenv('DB_NAME', 'smart83')
            )
            logger.info("✓ Database connection established")
        except Error as e:
            logger.error(f"✗ Database connection failed: {e}")
            raise
    
    def scrape_indeed_sa(self) -> List[Dict[str, Any]]:
        """Scrape jobs from Indeed South Africa"""
        logger.info("Scraping Indeed South Africa...")
        jobs = []
        
        try:
            # Indeed South Africa job listings
            url = "https://za.indeed.com/jobs?q=&l=South+Africa"
            headers = {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
            }
            
            response = requests.get(url, headers=headers, timeout=10)
            response.raise_for_status()
            
            soup = BeautifulSoup(response.content, 'html.parser')
            job_cards = soup.find_all('div', class_='job_seen_beacon')
            
            for card in job_cards[:20]:  # Limit to 20 jobs
                try:
                    title_elem = card.find('h2', class_='jobTitle')
                    company_elem = card.find('span', class_='companyName')
                    location_elem = card.find('div', class_='companyLocation')
                    salary_elem = card.find('div', class_='salary-snippet')
                    
                    if title_elem and company_elem:
                        job = {
                            'title': title_elem.get_text(strip=True),
                            'employer': company_elem.get_text(strip=True),
                            'location': location_elem.get_text(strip=True) if location_elem else 'South Africa',
                            'salary': salary_elem.get_text(strip=True) if salary_elem else 'Salary not specified',
                            'description': '',
                            'url': card.find('a')['href'] if card.find('a') else '',
                            'source': 'indeed.co.za',
                            'is_government': False,
                            'requires_z83': False,
                            'posted_at': datetime.now().isoformat(),
                        }
                        jobs.append(job)
                        logger.info(f"  ✓ Found: {job['title']} at {job['employer']}")
                except Exception as e:
                    logger.warning(f"  ✗ Error parsing job card: {e}")
                    continue
            
            logger.info(f"✓ Indeed: Found {len(jobs)} jobs")
            return jobs
            
        except Exception as e:
            logger.error(f"✗ Indeed scraping failed: {e}")
            return []
    
    def scrape_linkedin_sa(self) -> List[Dict[str, Any]]:
        """Scrape jobs from LinkedIn South Africa"""
        logger.info("Scraping LinkedIn South Africa...")
        jobs = []
        
        try:
            # LinkedIn South Africa job listings
            url = "https://za.linkedin.com/jobs/search?keywords=&location=South%20Africa"
            headers = {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
            }
            
            response = requests.get(url, headers=headers, timeout=10)
            response.raise_for_status()
            
            soup = BeautifulSoup(response.content, 'html.parser')
            job_cards = soup.find_all('div', class_='base-card')
            
            for card in job_cards[:20]:  # Limit to 20 jobs
                try:
                    title_elem = card.find('h3', class_='base-search-card__title')
                    company_elem = card.find('h4', class_='base-search-card__subtitle')
                    location_elem = card.find('span', class_='job-search-card__location')
                    
                    if title_elem and company_elem:
                        job = {
                            'title': title_elem.get_text(strip=True),
                            'employer': company_elem.get_text(strip=True),
                            'location': location_elem.get_text(strip=True) if location_elem else 'South Africa',
                            'salary': 'Salary not specified',
                            'description': '',
                            'url': card.find('a')['href'] if card.find('a') else '',
                            'source': 'linkedin.com',
                            'is_government': False,
                            'requires_z83': False,
                            'posted_at': datetime.now().isoformat(),
                        }
                        jobs.append(job)
                        logger.info(f"  ✓ Found: {job['title']} at {job['employer']}")
                except Exception as e:
                    logger.warning(f"  ✗ Error parsing job card: {e}")
                    continue
            
            logger.info(f"✓ LinkedIn: Found {len(jobs)} jobs")
            return jobs
            
        except Exception as e:
            logger.error(f"✗ LinkedIn scraping failed: {e}")
            return []
    
    def scrape_government_jobs(self) -> List[Dict[str, Any]]:
        """Scrape government jobs from DPSA (Department of Public Service and Administration)"""
        logger.info("Scraping Government Jobs (DPSA)...")
        jobs = []
        
        try:
            # DPSA Government Jobs Portal
            url = "https://www.dpsa.gov.za/dpsa2g/default.asp?pid=1&nid=22"
            headers = {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
            }
            
            response = requests.get(url, headers=headers, timeout=10)
            response.raise_for_status()
            
            soup = BeautifulSoup(response.content, 'html.parser')
            job_listings = soup.find_all('tr', class_='job-listing')
            
            for listing in job_listings[:20]:  # Limit to 20 jobs
                try:
                    cells = listing.find_all('td')
                    if len(cells) >= 4:
                        job = {
                            'title': cells[0].get_text(strip=True),
                            'employer': cells[1].get_text(strip=True),
                            'location': cells[2].get_text(strip=True),
                            'salary': cells[3].get_text(strip=True) if len(cells) > 3 else 'Salary not specified',
                            'description': '',
                            'url': '',
                            'source': 'dpsa.gov.za',
                            'is_government': True,
                            'requires_z83': True,  # Government jobs typically require Z83
                            'posted_at': datetime.now().isoformat(),
                        }
                        jobs.append(job)
                        logger.info(f"  ✓ Found: {job['title']} at {job['employer']}")
                except Exception as e:
                    logger.warning(f"  ✗ Error parsing job listing: {e}")
                    continue
            
            logger.info(f"✓ Government Jobs: Found {len(jobs)} jobs")
            return jobs
            
        except Exception as e:
            logger.error(f"✗ Government jobs scraping failed: {e}")
            return []
    
    def scrape_job_mail(self) -> List[Dict[str, Any]]:
        """Scrape jobs from Job Mail South Africa"""
        logger.info("Scraping Job Mail South Africa...")
        jobs = []
        
        try:
            # Job Mail South Africa
            url = "https://www.jobmail.co.za/jobs/search"
            headers = {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
            }
            
            response = requests.get(url, headers=headers, timeout=10)
            response.raise_for_status()
            
            soup = BeautifulSoup(response.content, 'html.parser')
            job_items = soup.find_all('div', class_='job-item')
            
            for item in job_items[:20]:  # Limit to 20 jobs
                try:
                    title_elem = item.find('h2', class_='job-title')
                    company_elem = item.find('p', class_='company-name')
                    location_elem = item.find('p', class_='job-location')
                    
                    if title_elem and company_elem:
                        job = {
                            'title': title_elem.get_text(strip=True),
                            'employer': company_elem.get_text(strip=True),
                            'location': location_elem.get_text(strip=True) if location_elem else 'South Africa',
                            'salary': 'Salary not specified',
                            'description': '',
                            'url': item.find('a')['href'] if item.find('a') else '',
                            'source': 'jobmail.co.za',
                            'is_government': False,
                            'requires_z83': False,
                            'posted_at': datetime.now().isoformat(),
                        }
                        jobs.append(job)
                        logger.info(f"  ✓ Found: {job['title']} at {job['employer']}")
                except Exception as e:
                    logger.warning(f"  ✗ Error parsing job item: {e}")
                    continue
            
            logger.info(f"✓ Job Mail: Found {len(jobs)} jobs")
            return jobs
            
        except Exception as e:
            logger.error(f"✗ Job Mail scraping failed: {e}")
            return []
    
    def save_jobs_to_database(self, jobs: List[Dict[str, Any]]):
        """Save scraped jobs to database"""
        if not self.db_connection or not jobs:
            logger.warning("No jobs to save or database not connected")
            return
        
        cursor = self.db_connection.cursor()
        
        try:
            insert_query = """
                INSERT INTO jobs 
                (title, employer, location, salary, description, url, source, is_government, requires_z83, posted_at)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                ON DUPLICATE KEY UPDATE
                posted_at = VALUES(posted_at)
            """
            
            for job in jobs:
                try:
                    cursor.execute(insert_query, (
                        job['title'],
                        job['employer'],
                        job['location'],
                        job['salary'],
                        job.get('description', ''),
                        job.get('url', ''),
                        job['source'],
                        job.get('is_government', False),
                        job.get('requires_z83', False),
                        job['posted_at']
                    ))
                except Error as e:
                    logger.warning(f"Failed to insert job: {e}")
                    continue
            
            self.db_connection.commit()
            logger.info(f"✓ Saved {cursor.rowcount} jobs to database")
            
        except Error as e:
            logger.error(f"✗ Database error: {e}")
            self.db_connection.rollback()
        finally:
            cursor.close()
    
    def run(self):
        """Run the complete scraper"""
        logger.info("=" * 60)
        logger.info("Smart83 South African Job Scraper")
        logger.info("=" * 60)
        
        all_jobs = []
        
        # Scrape from all sources
        all_jobs.extend(self.scrape_indeed_sa())
        all_jobs.extend(self.scrape_linkedin_sa())
        all_jobs.extend(self.scrape_government_jobs())
        all_jobs.extend(self.scrape_job_mail())
        
        logger.info(f"\nTotal jobs scraped: {len(all_jobs)}")
        
        # Save to database
        if all_jobs:
            self.save_jobs_to_database(all_jobs)
        
        # Close database connection
        if self.db_connection and self.db_connection.is_connected():
            self.db_connection.close()
            logger.info("✓ Database connection closed")
        
        logger.info("=" * 60)
        logger.info("Scraping completed successfully!")
        logger.info("=" * 60)


if __name__ == "__main__":
    scraper = SAJobScraper()
    scraper.run()
