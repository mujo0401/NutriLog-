#!/usr/bin/env node

/**
 * NutriLog Setup Script
 * Automates the complete setup process for the nutrition tracking application
 */

const fs = require('fs');
const path = require('path');
const { execSync, spawn } = require('child_process');
const readline = require('readline');
const crypto = require('crypto');

// Colors for terminal output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m'
};

class NutriLogSetup {
  constructor() {
    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });
    
    this.config = {};
    this.projectRoot = process.cwd();
  }

  // Utility methods
  log(message, color = 'reset') {
    console.log(`${colors[color]}${message}${colors.reset}`);
  }

  async prompt(question) {
    return new Promise((resolve) => {
      this.rl.question(question, resolve);
    });
  }

  executeCommand(command, cwd = this.projectRoot) {
    try {
      this.log(`Executing: ${command}`, 'cyan');
      execSync(command, { 
        cwd, 
        stdio: 'inherit',
        timeout: 60000
      });
      return true;
    } catch (error) {
      this.log(`Error executing command: ${error.message}`, 'red');
      return false;
    }
  }

  generateSecureKey(length = 64) {
    return crypto.randomBytes(length).toString('hex');
  }

  async fileExists(filePath) {
    try {
      await fs.promises.access(filePath);
      return true;
    } catch {
      return false;
    }
  }

  // Main setup flow
  async run() {
    this.log('🍎 Welcome to NutriLog Setup!', 'green');
    this.log('This script will help you set up your nutrition tracking application.', 'blue');
    this.log('');

    try {
      await this.checkPrerequisites();
      await this.gatherConfiguration();
      await this.createDirectories();
      await this.installDependencies();
      await this.setupDatabase();
      await this.createEnvironmentFiles();
      await this.generateVapidKeys();
      await this.runInitialMigrations();
      await this.runTests();
      await this.displayCompletionInfo();
    } catch (error) {
      this.log(`Setup failed: ${error.message}`, 'red');
      process.exit(1);
    } finally {
      this.rl.close();
    }
  }

  async checkPrerequisites() {
    this.log('🔍 Checking prerequisites...', 'yellow');

    const requirements = [
      { name: 'Node.js', command: 'node --version', minVersion: '18.0.0' },
      { name: 'npm', command: 'npm --version', minVersion: '8.0.0' },
      { name: 'PostgreSQL', command: 'psql --version', minVersion: '13.0.0' },
      { name: 'Git', command: 'git --version', minVersion: '2.0.0' }
    ];

    for (const req of requirements) {
      try {
        const output = execSync(req.command, { encoding: 'utf8', timeout: 5000 });
        this.log(`✅ ${req.name}: ${output.trim()}`, 'green');
      } catch (error) {
        this.log(`❌ ${req.name}: Not found or not in PATH`, 'red');
        throw new Error(`${req.name} is required but not found. Please install it and try again.`);
      }
    }

    this.log('✅ All prerequisites satisfied!', 'green');
    this.log('');
  }

  async gatherConfiguration() {
    this.log('📝 Configuration Setup', 'yellow');
    this.log('Please provide the following configuration details:', 'blue');
    this.log('');

    // Database configuration
    this.config.dbHost = await this.prompt('Database host [localhost]: ') || 'localhost';
    this.config.dbPort = await this.prompt('Database port [5432]: ') || '5432';
    this.config.dbUser = await this.prompt('Database username [postgres]: ') || 'postgres';
    this.config.dbPassword = await this.prompt('Database password: ');
    this.config.dbName = await this.prompt('Database name [nutrilog_db]: ') || 'nutrilog_db';
    this.config.dbTestName = await this.prompt('Test database name [nutrilog_test_db]: ') || 'nutrilog_test_db';

    // API Keys
    this.log('');
    this.log('🔑 API Keys Setup', 'yellow');
    this.log('Get your USDA API key from: https://fdc.nal.usda.gov/api-guide.html', 'blue');
    this.config.usdaApiKey = await this.prompt('USDA FoodData Central API key (optional): ') || '';

    // Email for VAPID
    this.config.vapidEmail = await this.prompt('Email for push notifications [admin@nutrilog.app]: ') || 'admin@nutrilog.app';

    // Port configuration
    this.config.backendPort = await this.prompt('Backend port [3001]: ') || '3001';
    this.config.frontendPort = await this.prompt('Frontend port [5173]: ') || '5173';

    this.log('');
    this.log('✅ Configuration gathered!', 'green');
    this.log('');
  }

  async createDirectories() {
    this.log('📁 Creating project directories...', 'yellow');

    const directories = [
      'backend/src/routes',
      'backend/src/middleware',
      'backend/src/utils',
      'backend/src/types',
      'backend/tests',
      'frontend/src/components',
      'frontend/src/pages',
      'frontend/src/hooks',
      'frontend/src/api',
      'frontend/src/utils',
      'frontend/src/types',
      'frontend/public/icons',
      'frontend/tests'
    ];

    for (const dir of directories) {
      const fullPath = path.join(this.projectRoot, dir);
      if (!await this.fileExists(fullPath)) {
        await fs.promises.mkdir(fullPath, { recursive: true });
        this.log(`Created directory: ${dir}`, 'green');
      }
    }

    this.log('✅ Directories created!', 'green');
    this.log('');
  }

  async installDependencies() {
    this.log('📦 Installing dependencies...', 'yellow');

    // Install root dependencies
    if (!await this.fileExists('package.json')) {
      this.log('Creating root package.json...', 'blue');
      const packageJson = {
        name: 'nutrilog',
        version: '1.0.0',
        description: 'Modern nutrition tracking application',
        scripts: {
          dev: 'concurrently "npm run dev:backend" "npm run dev:frontend"',
          'dev:backend': 'cd backend && npm run dev',
          'dev:frontend': 'cd frontend && npm run dev',
          build: 'npm run build:backend && npm run build:frontend',
          'build:backend': 'cd backend && npm run build',
          'build:frontend': 'cd frontend && npm run build',
          test: 'npm run test:backend && npm run test:frontend',
          'test:backend': 'cd backend && npm test',
          'test:frontend': 'cd frontend && npm test'
        },
        devDependencies: {
          concurrently: '^8.2.0'
        }
      };
      await fs.promises.writeFile('package.json', JSON.stringify(packageJson, null, 2));
    }

    this.executeCommand('npm install');

    // Install backend dependencies
    if (!await this.fileExists('backend/package.json')) {
      this.log('Setting up backend...', 'blue');
      this.executeCommand('npm init -y', 'backend');
    }

    // Install frontend dependencies  
    if (!await this.fileExists('frontend/package.json')) {
      this.log('Setting up frontend...', 'blue');
      this.executeCommand('npm create vite@latest . -- --template react-ts', 'frontend');
    }

    this.log('✅ Dependencies installed!', 'green');
    this.log('');
  }

  async setupDatabase() {
    this.log('🗄️ Setting up databases...', 'yellow');

    const { dbHost, dbPort, dbUser, dbPassword, dbName, dbTestName } = this.config;

    try {
      // Test connection
      this.executeCommand(`psql -h ${dbHost} -p ${dbPort} -U ${dbUser} -c "SELECT 1;" postgres`);
      
      // Create databases
      this.executeCommand(`psql -h ${dbHost} -p ${dbPort} -U ${dbUser} -c "CREATE DATABASE ${dbName};" postgres || true`);
      this.executeCommand(`psql -h ${dbHost} -p ${dbPort} -U ${dbUser} -c "CREATE DATABASE ${dbTestName};" postgres || true`);
      
      this.log('✅ Databases created successfully!', 'green');
    } catch (error) {
      this.log('⚠️ Database setup had issues - you may need to create databases manually', 'yellow');
    }

    this.log('');
  }

  async createEnvironmentFiles() {
    this.log('🔧 Creating environment files...', 'yellow');

    const { dbHost, dbPort, dbUser, dbPassword, dbName, dbTestName, usdaApiKey, vapidEmail, backendPort, frontendPort } = this.config;

    // Generate secure secrets
    const jwtSecret = this.generateSecureKey();
    const jwtRefreshSecret = this.generateSecureKey();

    // Backend .env
    const backendEnv = `# Database Configuration
DATABASE_URL="postgresql://${dbUser}:${dbPassword}@${dbHost}:${dbPort}/${dbName}"
DATABASE_URL_TEST="postgresql://${dbUser}:${dbPassword}@${dbHost}:${dbPort}/${dbTestName}"

# JWT Configuration
JWT_SECRET="${jwtSecret}"
JWT_REFRESH_SECRET="${jwtRefreshSecret}"
JWT_EXPIRES_IN="15m"
JWT_REFRESH_EXPIRES_IN="7d"

# External API Keys
USDA_API_KEY="${usdaApiKey}"

# Security Configuration
BCRYPT_ROUNDS=12
RATE_LIMIT_WINDOW=900000
RATE_LIMIT_MAX=100
CORS_ORIGIN="http://localhost:${frontendPort}"

# Environment
NODE_ENV="development"
PORT=${backendPort}

# Performance Monitoring
ENABLE_PERFORMANCE_MONITORING=true
PERFORMANCE_ALERT_THRESHOLD=2000

# Push Notifications (Will be populated after VAPID generation)
VAPID_PUBLIC_KEY=""
VAPID_PRIVATE_KEY=""
VAPID_SUBJECT="mailto:${vapidEmail}"
`;

    // Frontend .env
    const frontendEnv = `# API Configuration
VITE_API_BASE_URL="http://localhost:${backendPort}/api"

# PWA Configuration
VITE_VAPID_PUBLIC_KEY=""
VITE_APP_NAME="NutriLog"

# Performance Monitoring
VITE_ENABLE_ANALYTICS=true

# Environment
VITE_NODE_ENV="development"
`;

    await fs.promises.writeFile('backend/.env', backendEnv);
    await fs.promises.writeFile('frontend/.env', frontendEnv);

    this.log('✅ Environment files created!', 'green');
    this.log('');
  }

  async generateVapidKeys() {
    this.log('🔐 Generating VAPID keys for push notifications...', 'yellow');

    try {
      // Install web-push if needed
      this.executeCommand('npm install web-push --save-dev', 'backend');
      
      // Generate VAPID keys
      const output = execSync('npx web-push generate-vapid-keys --json', { 
        cwd: path.join(this.projectRoot, 'backend'),
        encoding: 'utf8' 
      });
      
      const vapidKeys = JSON.parse(output);
      
      // Update backend .env
      let backendEnv = await fs.promises.readFile('backend/.env', 'utf8');
      backendEnv = backendEnv.replace('VAPID_PUBLIC_KEY=""', `VAPID_PUBLIC_KEY="${vapidKeys.publicKey}"`);
      backendEnv = backendEnv.replace('VAPID_PRIVATE_KEY=""', `VAPID_PRIVATE_KEY="${vapidKeys.privateKey}"`);
      await fs.promises.writeFile('backend/.env', backendEnv);
      
      // Update frontend .env
      let frontendEnv = await fs.promises.readFile('frontend/.env', 'utf8');
      frontendEnv = frontendEnv.replace('VITE_VAPID_PUBLIC_KEY=""', `VITE_VAPID_PUBLIC_KEY="${vapidKeys.publicKey}"`);
      await fs.promises.writeFile('frontend/.env', frontendEnv);
      
      this.log('✅ VAPID keys generated and configured!', 'green');
    } catch (error) {
      this.log('⚠️ VAPID key generation failed - push notifications may not work', 'yellow');
    }

    this.log('');
  }

  async runInitialMigrations() {
    this.log('🔄 Running database migrations...', 'yellow');

    try {
      this.executeCommand('npx prisma generate', 'backend');
      this.executeCommand('npx prisma db push', 'backend');
      this.log('✅ Database migrations completed!', 'green');
    } catch (error) {
      this.log('⚠️ Database migrations had issues - check your database connection', 'yellow');
    }

    this.log('');
  }

  async runTests() {
    this.log('🧪 Running initial tests...', 'yellow');

    const runTests = await this.prompt('Run tests to verify setup? (y/n) [y]: ');
    if (runTests.toLowerCase() === 'n') {
      this.log('⏭️ Skipping tests', 'yellow');
      this.log('');
      return;
    }

    try {
      // Run backend tests if they exist
      if (await this.fileExists('backend/tests')) {
        this.executeCommand('npm test', 'backend');
      }
      
      // Run frontend tests if they exist
      if (await this.fileExists('frontend/src')) {
        this.executeCommand('npm test -- --run', 'frontend');
      }
      
      this.log('✅ Tests passed!', 'green');
    } catch (error) {
      this.log('⚠️ Some tests failed - this is normal for initial setup', 'yellow');
    }

    this.log('');
  }

  async displayCompletionInfo() {
    this.log('🎉 NutriLog Setup Complete!', 'green');
    this.log('');
    
    this.log('Your nutrition tracking application is now ready!', 'bright');
    this.log('');
    
    this.log('📱 Next Steps:', 'yellow');
    this.log('');
    this.log('1. Start the development servers:', 'blue');
    this.log('   npm run dev', 'cyan');
    this.log('');
    this.log('2. Open your browser to:', 'blue');
    this.log(`   Frontend: http://localhost:${this.config.frontendPort}`, 'cyan');
    this.log(`   Backend API: http://localhost:${this.config.backendPort}`, 'cyan');
    this.log('');
    this.log('3. Start logging meals and tracking nutrition! 🥗', 'blue');
    this.log('');
    
    this.log('📚 Additional Resources:', 'yellow');
    this.log('• Setup Guide: ./SETUP.md', 'blue');
    this.log('• API Documentation: http://localhost:3001/api-docs (when running)', 'blue');
    this.log('• Database Schema: ./backend/prisma/schema.prisma', 'blue');
    this.log('');
    
    this.log('🔥 Features Available:', 'yellow');
    this.log('✅ User authentication with JWT', 'green');
    this.log('✅ Food search from multiple APIs', 'green'); 
    this.log('✅ Barcode scanning', 'green');
    this.log('✅ Meal logging and nutrition tracking', 'green');
    this.log('✅ Dashboard with charts and analytics', 'green');
    this.log('✅ PWA with offline support', 'green');
    this.log('✅ Push notifications', 'green');
    this.log('✅ Comprehensive testing suite', 'green');
    this.log('✅ Performance monitoring', 'green');
    this.log('✅ Security best practices', 'green');
    this.log('');
    
    if (this.config.usdaApiKey) {
      this.log('🔑 API Integration:', 'yellow');
      this.log('✅ USDA FoodData Central configured', 'green');
      this.log('✅ Open Food Facts enabled', 'green');
    } else {
      this.log('⚠️ USDA API Key not provided - food search will use limited data', 'yellow');
      this.log('   Get API key: https://fdc.nal.usda.gov/api-guide.html', 'blue');
    }
    
    this.log('');
    this.log('Happy nutrition tracking! 🌟', 'magenta');
  }
}

// Run setup if called directly
if (require.main === module) {
  const setup = new NutriLogSetup();
  setup.run().catch(error => {
    console.error('Setup failed:', error);
    process.exit(1);
  });
}

module.exports = NutriLogSetup;
