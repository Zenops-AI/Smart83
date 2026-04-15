import { hash } from 'bcryptjs';
import mysql from 'mysql2/promise';

const SALT_ROUNDS = 10;

async function seedAdmin() {
  const connection = await mysql.createConnection({
    host: process.env.DATABASE_URL?.split('@')[1]?.split(':')[0] || 'localhost',
    user: process.env.DATABASE_URL?.split('://')[1]?.split(':')[0] || 'root',
    password: process.env.DATABASE_URL?.split(':')[2]?.split('@')[0] || '',
    database: process.env.DATABASE_URL?.split('/')[3] || 'smart83',
  });

  try {
    const email = 'ledwabaashley@outlook.com';
    const password = 'New25!@#$';
    const passwordHash = await hash(password, SALT_ROUNDS);

    // Check if admin already exists
    const [existing] = await connection.execute(
      'SELECT id FROM users WHERE email = ?',
      [email]
    );

    if (existing.length > 0) {
      console.log('✅ Admin account already exists');
      await connection.end();
      return;
    }

    // Create admin account
    await connection.execute(
      `INSERT INTO users (email, passwordHash, name, role, loginMethod, lastSignedIn, createdAt, updatedAt) 
       VALUES (?, ?, ?, ?, ?, NOW(), NOW(), NOW())`,
      [email, passwordHash, 'Master Admin', 'admin', 'email']
    );

    console.log('✅ Master admin account created successfully');
    console.log(`📧 Email: ${email}`);
    console.log(`🔐 Password: ${password}`);
    console.log('⚠️  IMPORTANT: Store this password securely!');

  } catch (error) {
    console.error('❌ Error creating admin account:', error.message);
    process.exit(1);
  } finally {
    await connection.end();
  }
}

seedAdmin();
