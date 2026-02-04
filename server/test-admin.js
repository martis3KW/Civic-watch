import { Database } from 'bun:sqlite';

const db = new Database('civic.db');

console.log('=== Checking Admin Users in Database ===');
const adminUsers = db.prepare('SELECT id, email, fullName, role FROM users WHERE role = ?').all('admin');
console.log('Admin users found:', adminUsers.length);
console.log(JSON.stringify(adminUsers, null, 2));

console.log('\n=== Testing Admin Login ===');
const testUser = db.prepare('SELECT id, email, password, fullName, role FROM users WHERE email = ?').get('admin@civic.local');
console.log('User found:', testUser ? 'Yes' : 'No');
if (testUser) {
    console.log('Email:', testUser.email);
    console.log('Role:', testUser.role);
    console.log('Full Name:', testUser.fullName);
    console.log('Has password hash:', testUser.password ? 'Yes' : 'No');
}

db.close();
