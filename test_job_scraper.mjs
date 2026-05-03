import axios from 'axios';

const BASE_URL = 'https://smart83enh-gfbtlvde.manus.space';

async function testJobScraper() {
  try {
    console.log('Testing job scraper endpoint...');
    
    // Test 1: Check if jobs endpoint exists
    console.log('\n1. Testing jobs.list endpoint...');
    const jobsResponse = await axios.get(`${BASE_URL}/api/trpc/jobs.list?input={}`, {
      timeout: 10000,
    });
    console.log('✅ jobs.list endpoint working');
    console.log(`Response:`, jobsResponse.data);
    
    // Test 2: Check if scraper.ingestJobs endpoint exists
    console.log('\n2. Testing scraper.ingestJobs endpoint...');
    const scraperResponse = await axios.post(`${BASE_URL}/api/trpc/scraper.ingestJobs`, {
      input: { source: 'all' },
    }, {
      timeout: 30000,
    });
    console.log('✅ scraper.ingestJobs endpoint working');
    console.log(`Response:`, scraperResponse.data);
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.response) {
      console.error('Response:', error.response.data);
    }
  }
}

testJobScraper();
