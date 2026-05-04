#!/usr/bin/env node

/**
 * Script to create the initial founder account
 * Usage: node scripts/create-founder.mjs
 */

import { createFounderAccount } from '../server/services/jwtAuthService.ts';

const FOUNDER_EMAIL = 'ledwabaashley@outlook.com';
const FOUNDER_PASSWORD = 'New25!@#$';
const FOUNDER_NAME = 'Ashley Ledwaba';

async function main() {
  try {
    console.log('Creating founder account...');
    console.log(`Email: ${FOUNDER_EMAIL}`);
    console.log(`Name: ${FOUNDER_NAME}`);

    const result = await createFounderAccount(
      FOUNDER_EMAIL,
      FOUNDER_PASSWORD,
      FOUNDER_NAME
    );

    if (result.success) {
      console.log('\n✅ Founder account created successfully!');
      console.log(`User ID: ${result.user?.id}`);
      console.log(`Email: ${result.user?.email}`);
      console.log(`Role: ${result.user?.role}`);
    } else {
      console.error('\n❌ Failed to create founder account:');
      console.error(result.error);
      process.exit(1);
    }
  } catch (error) {
    console.error('Error creating founder account:', error);
    process.exit(1);
  }
}

main();
