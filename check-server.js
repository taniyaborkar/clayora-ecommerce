#!/usr/bin/env node

const http = require('http');

console.log('Checking backend server on port 8080...\n');

// Test 1: /api/auth/test
console.log('Test 1: GET /api/auth/test');
const req1 = http.get('http://localhost:8080/api/auth/test', { timeout: 5000 }, (res) => {
    console.log(`Status: ${res.statusCode}`);
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => {
        console.log('Response:', data);
        console.log('');

        // Test 2: /api/products
        console.log('Test 2: GET /api/products');
        const req2 = http.get('http://localhost:8080/api/products', { timeout: 5000 }, (res) => {
            console.log(`Status: ${res.statusCode}`);
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                console.log('Response:', data.substring(0, 500));
                process.exit(0);
            });
        });

        req2.on('error', (e) => {
            console.error('Error:', e.message);
            process.exit(1);
        });
    });
});

req1.on('error', (e) => {
    console.error('✗ Connection failed:', e.message);
    console.log('\nTest 2: GET /api/products (testing backup endpoint)');

    const req2 = http.get('http://localhost:8080/api/products', { timeout: 5000 }, (res) => {
        console.log(`Status: ${res.statusCode}`);
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => {
            console.log('Response:', data.substring(0, 500));
            process.exit(0);
        });
    });

    req2.on('error', (e) => {
        console.error('✗ Connection failed:', e.message);
        process.exit(1);
    });
});

req1.on('timeout', () => {
    req1.destroy();
    console.error('✗ Request timed out');
    process.exit(1);
});