/**
 * 🚀 Crashless Basic Example
 * 
 * Minimal setup - just error handling, no telemetry
 * 
 * Run: npm run example:basic
 */

import express from 'express';
import crashless from 'crashless';

const PORT = 3001;
const app = express();

app.use(express.json());

// One-liner setup with no telemetry
app.use(crashless({
  log: true,
  maskMessages: false,
  appName: 'Basic Example API',
  telemetry: {
    engine: 'none',
    dashboard: false,
  },
}));

// Routes
app.get('/', (req, res) => {
  res.json({ message: 'Basic example - no telemetry' });
});

app.get('/error', async (req, res) => {
  throw crashless.createError('Test error', 500, 'TEST_ERROR');
});

app.get('/users/:id', async (req, res) => {
  const id = parseInt(req.params.id);
  if (id === 999) {
    throw crashless.createError('User not found', 404, 'USER_NOT_FOUND');
  }
  res.json({ id, name: `User ${id}` });
});

app.listen(PORT, () => {
  console.log(`\n🚀 Basic Example`);
  console.log(`   Server: http://localhost:${PORT}`);
  console.log(`\n📋 Configuration:`);
  console.log(`   ✅ Error handling enabled`);
  console.log(`   ❌ Dashboard disabled`);
  console.log(`   ❌ Metrics disabled`);
  console.log(`\n💡 Usage:`);
  console.log(`   Minimal overhead - just error handling`);
  console.log(`   No observability features`);
  console.log(`   Perfect for lightweight setups\n`);
});

// Automatic simulation
async function startSimulation() {
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  console.log('🔄 Starting automatic simulation...\n');
  
  setInterval(async () => {
    try {
      await fetch(`http://localhost:${PORT}/users/${Math.floor(Math.random() * 5)}`);
    } catch {}
  }, 2000);
  
  setInterval(async () => {
    try {
      await fetch(`http://localhost:${PORT}/error`);
    } catch {}
  }, 4000);
}

startSimulation();

