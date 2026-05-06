#!/usr/bin/env node

/**
 * Setup Founder Account Script
 * Creates the initial founder account for Smart83 system
 * Usage: node scripts/setup-founder.mjs
 */

import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import dotenv from 'dotenv';

dotenv.config();

const FOUNDER_EMAIL = 'ledwabaashley@outlook.com';
const FOUNDER_PASSWORD = 'New25!@#$';
const FOUNDER_NAME = 'Ashley Ledwaba';

async function setupFounder() {
  let connection;
  
  try {
    // Parse DATABASE_URL
    const dbUrl = new URL(process.env.DATABASE_URL);
    const config = {
      host: dbUrl.hostname,
      user: dbUrl.username,
      password: dbUrl.password,
      database: dbUrl.pathname.slice(1),
      ssl: {},
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
    };

    console.log('🔌 Connecting to database...');
    connection = await mysql.createConnection(config);

    // Check if founder already exists
    console.log('🔍 Checking if founder account exists...');
    const [existing] = await connection.execute(
      'SELECT id FROM users WHERE email = ? AND role = ?',
      [FOUNDER_EMAIL, 'founder']
    );

    if (existing.length > 0) {
      console.log('✅ Founder account already exists!');
      console.log(`   Email: ${FOUNDER_EMAIL}`);
      console.log(`   ID: ${existing[0].id}`);
      return;
    }

    // Hash password
    console.log('🔐 Hashing password...');
    const hashedPassword = await bcrypt.hash(FOUNDER_PASSWORD, 10);

    // Create founder account
    console.log('👤 Creating founder account...');
    const [result] = await connection.execute(
      `INSERT INTO users (
        email, 
        passwordHash, 
        name, 
        role, 
        loginMethod, 
        createdAt, 
        updatedAt
      ) VALUES (?, ?, ?, ?, ?, NOW(), NOW())`,
      [FOUNDER_EMAIL, hashedPassword, FOUNDER_NAME, 'founder', 'email']
    );

    const founderId = result.insertId;
    console.log('✅ Founder account created successfully!');
    console.log(`   ID: ${founderId}`);
    console.log(`   Email: ${FOUNDER_EMAIL}`);
    console.log(`   Name: ${FOUNDER_NAME}`);
    console.log(`   Role: founder`);

    // Create JWT refresh token
    console.log('🔑 Creating refresh token...');
    const refreshToken = crypto.randomBytes(32).toString('hex');
    const refreshTokenHash = await bcrypt.hash(refreshToken, 10);
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 days

    try {
      await connection.execute(
        `INSERT INTO refreshTokens (
          userId, 
          token, 
          expiresAt, 
          createdAt
        ) VALUES (?, ?, ?, NOW())`,
        [founderId, refreshTokenHash, expiresAt]
      );
      console.log('✅ Refresh token created!');
    } catch (error) {
      // Refresh tokens table may not exist yet, skip
      console.log('⚠️  Refresh tokens table not available, skipping...');
    }

    // Print login credentials
    console.log('\n📋 Founder Account Setup Complete!\n');
    console.log('Login Credentials:');
    console.log(`  Email: ${FOUNDER_EMAIL}`);
    console.log(`  Password: ${FOUNDER_PASSWORD}`);
    console.log(`  Role: founder`);
    console.log('\n🚀 Next Steps:');
    console.log('  1. Test JWT login at /api/trpc/auth.login');
    console.log('  2. Create admin invitations for other admins');
    console.log('  3. Test all three UIs (Job Seeker, Employer, Government)');

  } catch (error) {
    console.error('❌ Error setting up founder account:');
    console.error(error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

// Run setup
setupFounder();
