#!/usr/bin/env node

/**
 * API Testing Script for CHR Connect HR Authentication
 * 
 * This script tests all authentication endpoints to ensure they're working correctly.
 * Run with: node test-api.js
 */

const axios = require('axios');

// Configuration
const API_BASE_URL = 'http://localhost:8000/api'; // Update this to your API URL
const TEST_USER = {
  first_name: 'Test',
  last_name: 'User',
  email: 'test@example.com',
  password: 'password123',
  password_confirmation: 'password123',
  phone: '+1234567890'
};

// Colors for console output
const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  reset: '\x1b[0m'
};

const log = {
  success: (msg) => console.log(`${colors.green}✓ ${msg}${colors.reset}`),
  error: (msg) => console.log(`${colors.red}✗ ${msg}${colors.reset}`),
  warning: (msg) => console.log(`${colors.yellow}⚠ ${msg}${colors.reset}`),
  info: (msg) => console.log(`${colors.blue}ℹ ${msg}${colors.reset}`)
};

class APITester {
  constructor() {
    this.token = null;
    this.api = axios.create({
      baseURL: API_BASE_URL,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      }
    });
  }

  async testEndpoint(method, endpoint, data = null, expectAuth = false) {
    try {
      const config = {
        method,
        url: endpoint,
        ...(data && { data }),
        ...(expectAuth && this.token && {
          headers: { Authorization: `Bearer ${this.token}` }
        })
      };

      const response = await this.api(config);
      return {
        success: true,
        status: response.status,
        data: response.data
      };
    } catch (error) {
      return {
        success: false,
        status: error.response?.status || 0,
        data: error.response?.data || { message: error.message }
      };
    }
  }

  async testRegistration() {
    log.info('Testing user registration...');
    
    const result = await this.testEndpoint('POST', '/auth/register', TEST_USER);
    
    if (result.success && result.data.success) {
      log.success('Registration successful');
      this.token = result.data.data.token;
      return true;
    } else {
      log.error(`Registration failed: ${result.data.message || 'Unknown error'}`);
      return false;
    }
  }

  async testLogin() {
    log.info('Testing user login...');
    
    const result = await this.testEndpoint('POST', '/auth/login', {
      email: TEST_USER.email,
      password: TEST_USER.password
    });
    
    if (result.success && result.data.success) {
      log.success('Login successful');
      this.token = result.data.data.token;
      return true;
    } else {
      log.error(`Login failed: ${result.data.message || 'Unknown error'}`);
      return false;
    }
  }

  async testGetUser() {
    log.info('Testing get current user...');
    
    const result = await this.testEndpoint('GET', '/user', null, true);
    
    if (result.success && result.data.success) {
      log.success('Get user successful');
      return true;
    } else {
      log.error(`Get user failed: ${result.data.message || 'Unknown error'}`);
      return false;
    }
  }

  async testUpdateProfile() {
    log.info('Testing profile update...');
    
    const result = await this.testEndpoint('PUT', '/user/profile', {
      first_name: 'Updated',
      last_name: 'User'
    }, true);
    
    if (result.success && result.data.success) {
      log.success('Profile update successful');
      return true;
    } else {
      log.error(`Profile update failed: ${result.data.message || 'Unknown error'}`);
      return false;
    }
  }

  async testForgotPassword() {
    log.info('Testing forgot password...');
    
    const result = await this.testEndpoint('POST', '/auth/forgot-password', {
      email: TEST_USER.email
    });
    
    if (result.success && result.data.success) {
      log.success('Forgot password request successful');
      return true;
    } else {
      log.warning(`Forgot password failed: ${result.data.message || 'Unknown error'} (This might be expected if email is not configured)`);
      return false;
    }
  }

  async testLogout() {
    log.info('Testing logout...');
    
    const result = await this.testEndpoint('POST', '/auth/logout', null, true);
    
    if (result.success && result.data.success) {
      log.success('Logout successful');
      this.token = null;
      return true;
    } else {
      log.error(`Logout failed: ${result.data.message || 'Unknown error'}`);
      return false;
    }
  }

  async cleanup() {
    log.info('Cleaning up test user...');
    
    // First login again to get a fresh token
    const loginResult = await this.testEndpoint('POST', '/auth/login', {
      email: TEST_USER.email,
      password: TEST_USER.password
    });
    
    if (loginResult.success && loginResult.data.success) {
      this.token = loginResult.data.data.token;
      
      // Try to delete the test user (if endpoint exists)
      // Note: You might need to implement a delete user endpoint for testing
      log.warning('Test user cleanup: Consider manually removing test user from database');
    }
  }

  async runAllTests() {
    console.log('\n🚀 Starting API Authentication Tests\n');
    console.log(`Testing API at: ${API_BASE_URL}\n`);

    const tests = [
      { name: 'Registration', test: () => this.testRegistration() },
      { name: 'Login', test: () => this.testLogin() },
      { name: 'Get User', test: () => this.testGetUser() },
      { name: 'Update Profile', test: () => this.testUpdateProfile() },
      { name: 'Forgot Password', test: () => this.testForgotPassword() },
      { name: 'Logout', test: () => this.testLogout() }
    ];

    const results = [];
    
    for (const { name, test } of tests) {
      try {
        const result = await test();
        results.push({ name, success: result });
      } catch (error) {
        log.error(`${name} test crashed: ${error.message}`);
        results.push({ name, success: false });
      }
      console.log(''); // Add spacing
    }

    // Summary
    console.log('📊 Test Results Summary:');
    console.log('========================');
    
    const passed = results.filter(r => r.success).length;
    const total = results.length;
    
    results.forEach(({ name, success }) => {
      if (success) {
        log.success(`${name}: PASSED`);
      } else {
        log.error(`${name}: FAILED`);
      }
    });
    
    console.log(`\nOverall: ${passed}/${total} tests passed`);
    
    if (passed === total) {
      log.success('🎉 All tests passed! Your API is ready for mobile integration.');
    } else {
      log.warning('⚠️  Some tests failed. Please check your API configuration.');
    }

    // Cleanup
    await this.cleanup();
  }
}

// Run tests if this script is executed directly
if (require.main === module) {
  const tester = new APITester();
  tester.runAllTests().catch(error => {
    log.error(`Test runner crashed: ${error.message}`);
    process.exit(1);
  });
}

module.exports = APITester;