
import axios from 'axios';

const BASE_URL = 'http://localhost:3000';
const CONCURRENT_REQUESTS = 50;
const TOTAL_ROUNDS = 5;

async function runLoadTest() {
  console.log(`[LOAD TEST] Starting stress test: ${CONCURRENT_REQUESTS} concurrent requests x ${TOTAL_ROUNDS} rounds`);
  
  let successCount = 0;
  let failCount = 0;
  const start = Date.now();

  for (let round = 1; round <= TOTAL_ROUNDS; round++) {
    console.log(`[LOAD TEST] Round ${round}/${TOTAL_ROUNDS}...`);
    const promises = Array.from({ length: CONCURRENT_REQUESTS }).map(async () => {
      try {
        await axios.get(`${BASE_URL}/api/health`);
        successCount++;
      } catch (error) {
        failCount++;
      }
    });

    await Promise.all(promises);
  }

  const duration = Date.now() - start;
  const rps = (successCount + failCount) / (duration / 1000);

  console.log(`\n--- LOAD TEST RESULTS ---`);
  console.log(`Total Requests: ${successCount + failCount}`);
  console.log(`Success: ${successCount}`);
  console.log(`Failed: ${failCount}`);
  console.log(`Duration: ${duration}ms`);
  console.log(`Avg Throughput: ${rps.toFixed(2)} req/s`);
  console.log(`-------------------------\n`);
}

runLoadTest().catch(console.error);
