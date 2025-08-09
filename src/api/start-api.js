#!/usr/bin/env node

import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

console.log('🚀 Starting Analytics API Server...');

const apiServer = spawn('node', [join(__dirname, 'server.js')], {
  stdio: 'inherit',
  cwd: process.cwd()
});

apiServer.on('close', (code) => {
  console.log(`API server exited with code ${code}`);
});

apiServer.on('error', (error) => {
  console.error('Failed to start API server:', error);
});

// Handle cleanup
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down API server...');
  apiServer.kill('SIGINT');
  process.exit(0);
});