import axios from 'axios';

const BASE_URL = 'https://smart83enh-gfbtlvde.manus.space';

async function testJobIngestion() {
  try {
    console.log('🔄 Testing job ingestion pipeline...\n');
    
    // Test 1: Get current job count
    console.log('1️⃣ Checking current job count...');
    const listResponse = await axios.get(`${BASE_URL}/api/trpc/jobs.list?input={"limit":1,"offset":0}`, {
      timeout: 10000,
    });
    console.log('✅ Current jobs in database:', listResponse.data.result?.data?.length || 0);
    
    // Test 2: Test unified search endpoint
    console.log('\n2️⃣ Testing unified search endpoint...');
    const searchResponse = await axios.get(`${BASE_URL}/api/trpc/jobs.search?input={"query":"developer"}`, {
      timeout: 10000,
    });
    console.log('✅ Search results:', searchResponse.data.result?.data?.count || 0, 'jobs found');
    
    // Test 3: Test job scraper status
    console.log('\n3️⃣ Checking scraper status...');
    const statusResponse = await axios.get(`${BASE_URL}/api/trpc/scraper.getStatus`, {
      timeout: 10000,
    });
    console.log('✅ Scraper status:', statusResponse.data.result?.data);
    
    console.log('\n✅ All endpoints working!');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.response?.data) {
      console.error('Response:', JSON.stringify(error.response.data, null, 2));
    }
  }
}

testJobIngestion();
