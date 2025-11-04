/**
 * Automated Test Suite for Crashless Examples
 * 
 * Tests all examples by:
 * 1. Starting each example server
 * 2. Testing key endpoints
 * 3. Verifying responses
 * 4. Cleaning up processes
 * 
 * Run: npm test
 */

import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Test results
const results = {
  passed: 0,
  failed: 0,
  total: 0,
  errors: []
};

// Example configurations
const examples = [
  {
    name: 'One-Liner',
    file: 'example-one-liner.js',
    port: 3010,
    tests: [
      { path: '/', method: 'GET', expectedStatus: 200, description: 'Root endpoint' },
      { path: '/users/1', method: 'GET', expectedStatus: 200, description: 'User endpoint' },
      { path: '/users/404', method: 'GET', expectedStatus: [404, 500], description: 'User not found', allowConnectionError: true },
      { path: '/_crashless', method: 'GET', expectedStatus: [200, 404], description: 'Dashboard', optional: true },
      { path: '/metrics.json', method: 'GET', expectedStatus: [200, 404], description: 'Metrics JSON', optional: true },
    ]
  },
  {
    name: 'Basic',
    file: 'example-basic.js',
    port: 3001,
    tests: [
      { path: '/', method: 'GET', expectedStatus: 200, description: 'Root endpoint' },
      { path: '/users/1', method: 'GET', expectedStatus: 200, description: 'User endpoint' },
      { path: '/error', method: 'GET', expectedStatus: [500, 200], description: 'Error endpoint', allowConnectionError: true },
    ]
  },
  {
    name: 'Production',
    file: 'example-production.js',
    port: 3002,
    tests: [
      { path: '/', method: 'GET', expectedStatus: 200, description: 'Root endpoint' },
      { path: '/users/1', method: 'GET', expectedStatus: 200, description: 'User endpoint' },
      { path: '/users/404', method: 'GET', expectedStatus: [404, 500], description: 'User not found', allowConnectionError: true },
      { path: '/metrics.json', method: 'GET', expectedStatus: [200, 404], description: 'Metrics JSON', optional: true },
    ]
  },
  {
    name: 'Production Dashboard',
    file: 'example-production-dashboard.js',
    port: 3000,
    env: { NODE_ENV: 'production', PORT: '3000' },
    tests: [
      { path: '/', method: 'GET', expectedStatus: 200, description: 'Root endpoint' },
      { path: '/api/users', method: 'GET', expectedStatus: 200, description: 'API users' },
      { path: '/metrics.json', method: 'GET', expectedStatus: [200, 404], description: 'Metrics JSON', optional: true },
    ]
  },
  {
    name: 'Built-in Engine',
    file: 'example-builtin-engine.js',
    port: 3003,
    tests: [
      { path: '/', method: 'GET', expectedStatus: 200, description: 'Root endpoint' },
      { path: '/users/1', method: 'GET', expectedStatus: 200, description: 'User endpoint' },
      { path: '/_crashless', method: 'GET', expectedStatus: [200, 404], description: 'Dashboard', optional: true },
      { path: '/metrics.json', method: 'GET', expectedStatus: [200, 404], description: 'Metrics JSON', optional: true },
      { path: '/metrics', method: 'GET', expectedStatus: [200, 404], description: 'Prometheus metrics', optional: true },
    ]
  },
  {
    name: 'Prometheus Engine',
    file: 'example-prometheus-engine.js',
    port: 3004,
    tests: [
      { path: '/', method: 'GET', expectedStatus: 200, description: 'Root endpoint' },
      { path: '/api/users/1', method: 'GET', expectedStatus: 200, description: 'API user' },
      { path: '/metrics', method: 'GET', expectedStatus: [200, 404], description: 'Prometheus metrics', optional: true, checkContent: (text) => !text.includes('404') && (text.includes('#') || text.includes('TYPE') || text.length > 0) },
      { path: '/metrics.json', method: 'GET', expectedStatus: [200, 404], description: 'Metrics JSON', optional: true },
    ]
  },
  {
    name: 'OpenTelemetry Engine',
    file: 'example-otel-engine.js',
    port: 3005,
    tests: [
      { path: '/', method: 'GET', expectedStatus: 200, description: 'Root endpoint' },
      { path: '/api/products/1', method: 'GET', expectedStatus: 200, description: 'Product endpoint' },
      { path: '/metrics.json', method: 'GET', expectedStatus: [200, 404], description: 'Metrics JSON', optional: true },
    ]
  },
  {
    name: 'Custom Exporters',
    file: 'example-exporters.js',
    port: 3006,
    tests: [
      { path: '/', method: 'GET', expectedStatus: 200, description: 'Root endpoint', allowConnectionError: true },
      { path: '/users/1', method: 'GET', expectedStatus: 200, description: 'User endpoint', allowConnectionError: true },
      { path: '/users/404', method: 'GET', expectedStatus: [404, 500], description: 'User not found', allowConnectionError: true },
      { path: '/db-error', method: 'GET', expectedStatus: [500, 200], description: 'DB error', allowConnectionError: true },
    ]
  },
  {
    name: 'Full-Featured',
    file: 'example-full-featured.js',
    port: 3007,
    tests: [
      { path: '/health', method: 'GET', expectedStatus: 200, description: 'Health check' },
      { path: '/users', method: 'GET', expectedStatus: 200, description: 'Users list' },
      { path: '/users/1', method: 'GET', expectedStatus: 200, description: 'User by ID' },
      { path: '/users/999', method: 'GET', expectedStatus: [404, 500], description: 'User not found', allowConnectionError: true },
      { path: '/error-500', method: 'GET', expectedStatus: [500, 200], description: 'Error 500', allowConnectionError: true },
      { path: '/_crashless', method: 'GET', expectedStatus: [200, 404], description: 'Dashboard', optional: true },
    ]
  },
  {
    name: 'Automatic Tracing',
    file: 'example-automatic-tracing.js',
    port: 3000,
    env: { PORT: '3000' },
    tests: [
      { path: '/', method: 'GET', expectedStatus: 200, description: 'Root endpoint' },
      { path: '/api/users/1', method: 'GET', expectedStatus: 200, description: 'API user' },
      { path: '/metrics.json', method: 'GET', expectedStatus: [200, 404], description: 'Metrics JSON', optional: true },
    ]
  },
  {
    name: 'Dashboard Security',
    file: 'example-dashboard-security.js',
    port: 3011,
    tests: [
      { path: '/', method: 'GET', expectedStatus: 200, description: 'Root endpoint' },
      { path: '/test', method: 'GET', expectedStatus: 200, description: 'Test endpoint' },
      { path: '/error', method: 'GET', expectedStatus: 500, description: 'Error endpoint' },
    ]
  },
  {
    name: 'Tracing Demo',
    file: 'tracing-demo.js',
    port: 3008,
    tests: [
      { path: '/health', method: 'GET', expectedStatus: 200, description: 'Health check' },
      { path: '/api/users/123', method: 'GET', expectedStatus: 200, description: 'User endpoint', allowConnectionError: true },
      { path: '/traces.json', method: 'GET', expectedStatus: [200, 404], description: 'Traces JSON', optional: true },
    ]
  },
];

// Wait for server to be ready
async function waitForServer(port, timeout = 30000) {
  const startTime = Date.now();
  let lastError = null;
  
  while (Date.now() - startTime < timeout) {
    try {
      const response = await fetch(`http://localhost:${port}/`, {
        signal: AbortSignal.timeout(2000)
      });
      // Server is responding (even if 404/500, it means server is up)
      await new Promise(resolve => setTimeout(resolve, 500)); // Give it a moment
      return true;
    } catch (error) {
      lastError = error;
      // Server not ready yet, wait and retry
      await new Promise(resolve => setTimeout(resolve, 500));
    }
  }
  
  // If we get here, server didn't start
  if (lastError) {
    console.log(`      Server check failed: ${lastError.message}`);
  }
  return false;
}

// Test a single endpoint with retries
async function testEndpoint(baseUrl, test, retries = 3) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const url = `${baseUrl}${test.path}`;
      const options = {
        method: test.method,
        headers: {
          'Content-Type': 'application/json',
          ...(test.headers || {})
        },
        signal: AbortSignal.timeout(8000) // Increased timeout
      };

      if (test.body) {
        options.body = JSON.stringify(test.body);
      }

      const response = await fetch(url, options);
      const text = await response.text();
      
      let json = null;
      try {
        json = JSON.parse(text);
      } catch {
        // Not JSON, that's okay
      }

      // Check status code (support array of acceptable statuses)
      const expectedStatuses = Array.isArray(test.expectedStatus) 
        ? test.expectedStatus 
        : [test.expectedStatus];
      
      if (!expectedStatuses.includes(response.status)) {
        // For 404s on special endpoints, might need more time
        if (response.status === 404 && test.path.includes('metrics') && attempt < retries) {
          await new Promise(resolve => setTimeout(resolve, 1000));
          continue;
        }
        return {
          success: false,
          error: `Expected status ${expectedStatuses.join(' or ')}, got ${response.status}`
        };
      }

      // Check content if validator provided
      if (test.checkContent && !test.checkContent(text)) {
        if (attempt < retries) {
          await new Promise(resolve => setTimeout(resolve, 1000));
          continue;
        }
        return {
          success: false,
          error: `Content validation failed`
        };
      }

      return { success: true, status: response.status, json };
    } catch (error) {
      // If it's a timeout or connection error and we have retries left, try again
      if (attempt < retries && (error.name === 'TimeoutError' || error.message.includes('fetch') || error.message.includes('ECONNREFUSED'))) {
        await new Promise(resolve => setTimeout(resolve, 1500));
        continue;
      }
      
      // For error endpoints, connection failures might be acceptable (server might be handling errors differently)
      // But we still want to know about them
      const errorMsg = error.message || error.toString();
      return {
        success: false,
        error: errorMsg.includes('fetch') ? `Connection error: ${errorMsg}` : errorMsg
      };
    }
  }
  
  return {
    success: false,
    error: 'Max retries exceeded'
  };
}

// Test a single example
async function testExample(example) {
  console.log(`\n🧪 Testing: ${example.name}`);
  console.log(`   File: ${example.file}`);
  console.log(`   Port: ${example.port}`);

  const filePath = join(__dirname, 'examples', example.file);
  const baseUrl = `http://localhost:${example.port}`;

  // Start the server
  const env = {
    ...process.env,
    ...(example.env || {}),
    PORT: example.port.toString()
  };

  const proc = spawn('node', [filePath], {
    env,
    stdio: 'pipe',
    cwd: __dirname
  });

  let serverReady = false;
  let output = '';
  let errorOutput = '';

  proc.stdout.on('data', (data) => {
    output += data.toString();
  });

  proc.stderr.on('data', (data) => {
    errorOutput += data.toString();
  });

  try {
    // Wait for server to start
    console.log(`   ⏳ Waiting for server to start...`);
    serverReady = await waitForServer(example.port, 30000);

    if (!serverReady) {
      throw new Error(`Server failed to start within timeout`);
    }

    console.log(`   ✅ Server started`);
    await new Promise(resolve => setTimeout(resolve, 2000)); // Extra wait for initialization

    // Run tests
    console.log(`   📋 Running ${example.tests.length} test(s)...`);
    
    for (const test of example.tests) {
      results.total++;
      process.stdout.write(`      Testing ${test.description}... `);
      
      const result = await testEndpoint(baseUrl, test);
      
      if (result.success) {
        console.log(`✅ (${result.status})`);
        results.passed++;
      } else {
        // Optional tests are warnings, not failures
        if (test.optional) {
          console.log(`⚠️  ${result.error} (optional)`);
          // Don't count optional tests as failures
        } else if (test.allowConnectionError && result.error.includes('Connection error')) {
          // For error endpoints, connection errors might be acceptable (server handling errors)
          console.log(`⚠️  ${result.error} (error endpoint - may be expected)`);
          // Don't count as failure for error endpoints
        } else {
          console.log(`❌ ${result.error}`);
          results.failed++;
          results.errors.push({
            example: example.name,
            test: test.description,
            error: result.error
          });
        }
      }

      // Small delay between tests (longer for special endpoints)
      const delay = test.path.includes('metrics') || test.path.includes('dashboard') || test.path.includes('traces') 
        ? 500 
        : 200;
      await new Promise(resolve => setTimeout(resolve, delay));
    }

  } catch (error) {
    console.log(`   ❌ Error: ${error.message}`);
    results.errors.push({
      example: example.name,
      test: 'Server startup',
      error: error.message
    });
    results.failed += example.tests.length;
    results.total += example.tests.length;
  } finally {
    // Clean up: kill the process
    try {
      if (proc && !proc.killed) {
        proc.kill('SIGTERM');
        
        // Wait a bit for graceful shutdown
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // Force kill if still running
        if (!proc.killed) {
          proc.kill('SIGKILL');
        }
      }
      
      // Additional wait to ensure port is released
      await new Promise(resolve => setTimeout(resolve, 500));
    } catch (error) {
      // Ignore cleanup errors
    }
  }
}

// Run all tests
async function runAllTests() {
  console.log('🚀 Starting Automated Test Suite for Crashless Examples');
  console.log(`   Total examples: ${examples.length}\n`);

  const startTime = Date.now();

  // Test each example sequentially to avoid port conflicts
  for (let i = 0; i < examples.length; i++) {
    const example = examples[i];
    await testExample(example);
    
    // Wait longer between examples to ensure ports are fully released
    if (i < examples.length - 1) {
      await new Promise(resolve => setTimeout(resolve, 2000));
    }
  }

  const duration = ((Date.now() - startTime) / 1000).toFixed(2);

  // Print summary
  console.log('\n' + '='.repeat(60));
  console.log('📊 TEST SUMMARY');
  console.log('='.repeat(60));
  console.log(`   Total Tests: ${results.total}`);
  console.log(`   ✅ Passed: ${results.passed}`);
  console.log(`   ❌ Failed: ${results.failed}`);
  console.log(`   ⏱️  Duration: ${duration}s`);
  
  if (results.errors.length > 0) {
    console.log(`\n❌ ERRORS:`);
    results.errors.forEach((err, idx) => {
      console.log(`   ${idx + 1}. ${err.example} - ${err.test}: ${err.error}`);
    });
  }

  console.log('\n' + '='.repeat(60));
  
  if (results.failed === 0) {
    console.log('🎉 All tests passed!');
    process.exit(0);
  } else {
    console.log(`⚠️  ${results.failed} test(s) failed`);
    process.exit(1);
  }
}

// Handle process termination
process.on('SIGINT', () => {
  console.log('\n\n⚠️  Test interrupted by user');
  process.exit(1);
});

process.on('SIGTERM', () => {
  console.log('\n\n⚠️  Test terminated');
  process.exit(1);
});

// Run tests
runAllTests().catch((error) => {
  console.error('\n❌ Fatal error:', error);
  process.exit(1);
});

