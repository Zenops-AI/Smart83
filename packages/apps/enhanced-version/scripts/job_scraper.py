#!/usr/bin/env python3
"""
South African Job Board Scraper
Scrapes jobs from PNet, CareerJunction, LinkedIn, and other SA job boards
Can be run as a standalone script or called from Node.js backend
"""

import json
import asyncio
import aiohttp
from datetime import datetime, timedelta
from typing import List, Dict, Any
import logging
from urllib.parse import urljoin, quote

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='[%(asctime)s] [JobScraper] %(levelname)s: %(message)s'
)
logger = logging.getLogger(__name__)

class JobScraper:
    """Scrapes jobs from multiple South African job boards"""
    
    def __init__(self):
        self.session = None
        self.jobs: List[Dict[str, Any]] = []
        self.headers = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
    
    async def __aenter__(self):
        self.session = aiohttp.ClientSession()
        return self
    
    async def __aexit__(self, exc_type, exc_val, exc_tb):
        if self.session:
            await self.session.close()
    
    async def scrape_pnet(self, location: str = 'South Africa', limit: int = 20) -> List[Dict]:
        """Scrape jobs from PNet (pnet.co.za)"""
        try:
            logger.info(f'Scraping PNet for location: {location}')
            
            # PNet search URL
            url = f'https://www.pnet.co.za/jobs?q=&l={quote(location)}&p=1'
            
            async with self.session.get(url, headers=self.headers, timeout=aiohttp.ClientTimeout(total=10)) as resp:
                if resp.status != 200:
                    logger.warning(f'PNet returned status {resp.status}')
                    return []
                
                html = await resp.text()
                
                # Parse HTML to extract job listings
                # This is a simplified example - actual parsing would need BeautifulSoup
                jobs = self._parse_pnet_html(html, limit)
                logger.info(f'Found {len(jobs)} jobs on PNet')
                return jobs
                
        except Exception as e:
            logger.error(f'Error scraping PNet: {e}')
            return []
    
    async def scrape_careerjunction(self, location: str = 'South Africa', limit: int = 20) -> List[Dict]:
        """Scrape jobs from CareerJunction (careerjunction.co.za)"""
        try:
            logger.info(f'Scraping CareerJunction for location: {location}')
            
            # CareerJunction API endpoint
            url = 'https://www.careerjunction.co.za/api/jobs/search'
            params = {
                'location': location,
                'limit': limit,
                'page': 1
            }
            
            async with self.session.get(url, params=params, headers=self.headers, timeout=aiohttp.ClientTimeout(total=10)) as resp:
                if resp.status != 200:
                    logger.warning(f'CareerJunction returned status {resp.status}')
                    return []
                
                data = await resp.json()
                jobs = self._transform_careerjunction_jobs(data.get('jobs', []))
                logger.info(f'Found {len(jobs)} jobs on CareerJunction')
                return jobs
                
        except Exception as e:
            logger.error(f'Error scraping CareerJunction: {e}')
            return []
    
    async def scrape_linkedin(self, keywords: str = 'jobs', location: str = 'South Africa', limit: int = 20) -> List[Dict]:
        """Scrape jobs from LinkedIn (requires authentication or API)"""
        try:
            logger.info(f'Scraping LinkedIn for keywords: {keywords}')
            
            # LinkedIn API endpoint (would require API key)
            url = 'https://api.linkedin.com/v2/jobs'
            headers = {
                **self.headers,
                'Authorization': f'Bearer {self._get_linkedin_token()}'
            }
            
            params = {
                'keywords': keywords,
                'location': location,
                'limit': limit
            }
            
            async with self.session.get(url, params=params, headers=headers, timeout=aiohttp.ClientTimeout(total=10)) as resp:
                if resp.status != 200:
                    logger.warning(f'LinkedIn returned status {resp.status}')
                    return []
                
                data = await resp.json()
                jobs = self._transform_linkedin_jobs(data.get('jobs', []))
                logger.info(f'Found {len(jobs)} jobs on LinkedIn')
                return jobs
                
        except Exception as e:
            logger.error(f'Error scraping LinkedIn: {e}')
            return []
    
    def _parse_pnet_html(self, html: str, limit: int) -> List[Dict]:
        """Parse PNet HTML response"""
        # This would use BeautifulSoup to parse HTML
        # For now, returning empty list as placeholder
        return []
    
    def _transform_careerjunction_jobs(self, jobs: List[Dict]) -> List[Dict]:
        """Transform CareerJunction jobs to standard format"""
        transformed = []
        for job in jobs:
            transformed.append({
                'job_id': job.get('id'),
                'job_title': job.get('title'),
                'employer_name': job.get('company'),
                'job_description': job.get('description'),
                'job_city': job.get('city'),
                'job_state': job.get('province'),
                'job_country': 'South Africa',
                'job_employment_type': job.get('employment_type', 'FULLTIME'),
                'job_is_remote': job.get('is_remote', False),
                'job_apply_link': job.get('apply_url'),
                'job_posted_at_datetime_utc': job.get('posted_date'),
                'job_salary_currency': 'ZAR',
                'source': 'CareerJunction'
            })
        return transformed
    
    def _transform_linkedin_jobs(self, jobs: List[Dict]) -> List[Dict]:
        """Transform LinkedIn jobs to standard format"""
        transformed = []
        for job in jobs:
            transformed.append({
                'job_id': job.get('id'),
                'job_title': job.get('title'),
                'employer_name': job.get('company'),
                'job_description': job.get('description'),
                'job_city': job.get('city'),
                'job_state': job.get('state'),
                'job_country': 'South Africa',
                'job_employment_type': job.get('employment_type', 'FULLTIME'),
                'job_is_remote': job.get('is_remote', False),
                'job_apply_link': job.get('apply_url'),
                'job_posted_at_datetime_utc': job.get('posted_date'),
                'job_salary_currency': 'ZAR',
                'source': 'LinkedIn'
            })
        return transformed
    
    def _get_linkedin_token(self) -> str:
        """Get LinkedIn API token from environment"""
        import os
        return os.getenv('LINKEDIN_API_KEY', '')
    
    async def scrape_all(self, location: str = 'South Africa', limit: int = 20) -> List[Dict]:
        """Scrape all job boards concurrently"""
        logger.info(f'Starting scrape for location: {location}')
        
        tasks = [
            self.scrape_pnet(location, limit),
            self.scrape_careerjunction(location, limit),
            self.scrape_linkedin('jobs', location, limit),
        ]
        
        results = await asyncio.gather(*tasks, return_exceptions=True)
        
        all_jobs = []
        for result in results:
            if isinstance(result, Exception):
                logger.error(f'Scraping task failed: {result}')
            elif isinstance(result, list):
                all_jobs.extend(result)
        
        logger.info(f'Scrape complete. Found {len(all_jobs)} total jobs')
        return all_jobs


async def main():
    """Main entry point for standalone execution"""
    import sys
    
    location = sys.argv[1] if len(sys.argv) > 1 else 'South Africa'
    limit = int(sys.argv[2]) if len(sys.argv) > 2 else 20
    
    async with JobScraper() as scraper:
        jobs = await scraper.scrape_all(location, limit)
        
        # Output as JSON
        output = {
            'success': True,
            'jobs': jobs,
            'count': len(jobs),
            'timestamp': datetime.now().isoformat()
        }
        
        print(json.dumps(output, indent=2, default=str))


if __name__ == '__main__':
    asyncio.run(main())
