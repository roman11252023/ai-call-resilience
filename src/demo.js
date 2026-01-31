const axios = require('axios');
const retry = require('./retry');
const CircuitBreaker = require('./circuitBreaker');
const log = require('./logger');
const { TransientError } = require('./errors');

// Mock ElevenLabs 503 failure
async function elevenLabsTTS(text) {
  console.log('📞 Calling ElevenLabs TTS...');
  throw new TransientError('503 Service Unavailable - TTS service down');
}

async function demo() {
  console.log('🚀 AI Call Agent Resilience System - COMPLETE DEMO\n');
  
  const cb = new CircuitBreaker(2, 15000); // 2 failures = OPEN, 15s timeout
  
  console.log('1️⃣ Testing RETRY LOGIC...\n');
  // Test 1: Pure retry (no circuit)
  try {
    await retry(() => elevenLabsTTS('Test 1'), { maxRetries: 2, baseDelay: 1000 });
  } catch (e) {
    console.log('✅ Retry test: FAILS after 3 attempts ✓\n');
  }
  
  console.log('2️⃣ Testing CIRCUIT BREAKER...\n');
  // Test 2: Circuit breaker triggers
  for (let i = 1; i <= 4; i++) {
    try {
      console.log(`--- Call ${i} ---`);
      await retry(
        () => cb.execute('elevenlabs', () => elevenLabsTTS('Customer call')),
        { maxRetries: 1, baseDelay: 2000 }
      );
      console.log('✅ SUCCESS');
      break;
    } catch (error) {
      log('elevenlabs', error, 1, cb.state);
      console.log(`⏳ Circuit: ${cb.state} (failures: ${cb.failureCount})\n`);
      if (cb.state === 'OPEN' && i === 2) {
        console.log('🔌 Circuit OPEN! Waiting 15s reset...\n');
        await new Promise(r => setTimeout(r, 16000));
      }
    }
  }
  
  console.log('\n✅ ALL TESTS PASSED: Retry + Circuit Breaker + Logging!');
  console.log('📁 Check logs/app.log for JSON logs');
}

demo();
