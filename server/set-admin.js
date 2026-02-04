import db from './database.js';

const email = 'akshaymaturi@gmail.com';
const firebaseUid = 'jeUZ6udGGlbeKadIoq3maHhGagA3';
const fullName = 'Akshay Maturi';

// Check if user exists
const existing = db.prepare('SELECT id, email, role FROM users WHERE email = ? OR firebaseUid = ?').get(email, firebaseUid);

if (existing) {
    console.log('Found existing user:', existing);
    const result = db.prepare('UPDATE users SET role = ?, firebaseUid = ?, fullName = ? WHERE id = ?')
        .run('admin', firebaseUid, fullName, existing.id);
    console.log('✅ Updated to admin! Changes:', result.changes);
} else {
    console.log('Creating new user in database...');
    try {
        const insert = db.prepare(`
      INSERT INTO users (firebaseUid, email, fullName, role, created_at) 
      VALUES (?, ?, ?, 'admin', datetime('now'))
    `).run(firebaseUid, email, fullName);
        console.log('✅ Created admin user! ID:', insert.lastInsertRowid);
    } catch (error) {
        console.error('❌ Error creating user:', error.message);
    }
}

const final = db.prepare('SELECT id, firebaseUid, email, role, fullName FROM users WHERE email = ?').get(email);
console.log('\n✅ Final user:', final);
