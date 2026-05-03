import axios from 'axios';

const BASE_URL = 'https://smart83enh-gfbtlvde.manus.space';

async function test() {
  try {
    // Try POST with input in body
    const response = await axios.post(`${BASE_URL}/api/trpc/jobs.list`, 
      { input: { limit: 10, offset: 0 } },
      { timeout: 10000 }
    );
    console.log('Response:', response.data);
  } catch (error) {
    console.error('Error:', error.message);
    if (error.response?.data) {
      console.error('Data:', error.response.data);
    }
  }
}

test();
