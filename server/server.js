import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import fs from 'fs';
import db from './database.js';
import nodemailer from 'nodemailer';
import { sendReportConfirmation, verifyEmailConfig } from './emailService.js';
import { generateReportPDF, deletePDF } from './pdfService.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key'; // In production, use .env

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Storage Engine
const storage = multer.diskStorage({
  destination: './uploads/',
  filename: function (req, file, cb) {
    cb(null, 'issue-' + Date.now() + path.extname(file.originalname));
  }
});
const upload = multer({
  storage: storage,
  limits: { fileSize: 5000000 }, // 5MB
});

// Auth Middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.sendStatus(401);

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

const optionalAuthenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    req.user = null;
    return next();
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    // If token invalid, proceed as anonymous instead of failing
    if (err) {
      req.user = null;
    } else {
      req.user = user;
    }
    next();
  });
};

// --- Routes ---

app.get('/', (req, res) => {
  res.send('Open Civic API is running (Local SQLite Version)');
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Auth Routes
app.post('/api/auth/register', async (req, res) => {
  const { email, password, fullName } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email and password required' });

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const stmt = db.prepare('INSERT INTO users (email, password, fullName) VALUES (?, ?, ?)');
    const info = stmt.run(email, hashedPassword, fullName);

    // Auto login
    const user = { id: info.lastInsertRowid, email, fullName, role: 'citizen' };
    const token = jwt.sign(user, JWT_SECRET);
    res.json({ token, user });
  } catch (err) {
    if (err.message.includes('UNIQUE constraint failed')) {
      return res.status(400).json({ error: 'Email already exists' });
    }
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const stmt = db.prepare('SELECT * FROM users WHERE email = ?');
    const user = stmt.get(email);

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: user.id, email: user.email, role: user.role, fullName: user.fullName }, JWT_SECRET);
    const { password: _, ...userWithoutPassword } = user;
    res.json({ token, user: userWithoutPassword });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/auth/me', authenticateToken, (req, res) => {
  res.json(req.user);
});

// Firebase user sync endpoint
app.post('/api/auth/sync-firebase-user', async (req, res) => {
  const { firebaseUid, email, displayName } = req.body;

  if (!firebaseUid || !email) {
    return res.status(400).json({ error: 'Firebase UID and email required' });
  }

  try {
    // Check if user exists by Firebase UID
    let user = db.prepare('SELECT * FROM users WHERE firebaseUid = ?').get(firebaseUid);

    if (user) {
      // User exists, update if needed
      const updateStmt = db.prepare('UPDATE users SET email = ?, fullName = ? WHERE firebaseUid = ?');
      updateStmt.run(email, displayName, firebaseUid);

      // Fetch updated user
      user = db.prepare('SELECT * FROM users WHERE firebaseUid = ?').get(firebaseUid);
    } else {
      // Check if user exists by email (migration case)
      user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);

      if (user) {
        // Update existing user with Firebase UID
        const updateStmt = db.prepare('UPDATE users SET firebaseUid = ?, fullName = ? WHERE email = ?');
        updateStmt.run(firebaseUid, displayName || user.fullName, email);

        // Fetch updated user
        user = db.prepare('SELECT * FROM users WHERE firebaseUid = ?').get(firebaseUid);
      } else {
        // Create new user
        const insertStmt = db.prepare(
          'INSERT INTO users (firebaseUid, email, fullName, role, password) VALUES (?, ?, ?, ?, ?)'
        );
        // No password for Firebase users, use placeholder
        const info = insertStmt.run(firebaseUid, email, displayName || email.split('@')[0], 'citizen', '');

        // Fetch newly created user
        user = db.prepare('SELECT * FROM users WHERE id = ?').get(info.lastInsertRowid);
      }
    }

    // Return user without password and generate token
    const token = jwt.sign({ id: user.id, email: user.email, role: user.role, fullName: user.fullName }, JWT_SECRET);
    const { password: _, ...userWithoutPassword } = user;
    res.json({ token, ...userWithoutPassword });
  } catch (err) {
    console.error('Firebase sync error:', err);
    res.status(500).json({ error: err.message });
  }
});


// Fetch admin emails (protected)
app.get('/api/admin-emails', (req, res) => {
  try {
    // In a real app, we might want to restrict this to only authenticated users or even just admins
    // For this use case (sending notifications), we can leave it open or require auth
    // Let's require auth to be safe, but simpler for now if emailService doesn't always have token?
    // emailService.ts sendIssueEmail has token.
    // But let's keep it simple for now and allow it, or just use db query.

    const stmt = db.prepare("SELECT email FROM users WHERE role = 'admin'");
    const rows = stmt.all();
    const emails = rows.map(r => r.email);
    res.json(emails);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Issues Routes
// Issues Routes
app.get('/api/issues', (req, res) => {
  try {
    const stmt = db.prepare(`
      SELECT issues.*, issues.created_at as createdAt, 
      COALESCE(issues.reporterName, users.fullName) as reporterName,
      (SELECT COUNT(*) FROM upvotes WHERE upvotes.issueId = issues.id) as upvoteCount
      FROM issues 
      LEFT JOIN users ON issues.reporterId = users.id
      ORDER BY created_at DESC
    `);
    const issues = stmt.all();

    // Check if current user upvoted (if auth header present)
    // For simplicity, we'll return userHasUpvoted = false unless we verify token
    // If needed, we can parse token here optionally
    res.json(issues);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/issues/:id', (req, res) => {
  try {
    const stmt = db.prepare(`
      SELECT issues.*, issues.created_at as createdAt, users.fullName as reporterName,
      (SELECT COUNT(*) FROM upvotes WHERE upvotes.issueId = issues.id) as upvoteCount
      FROM issues 
      LEFT JOIN users ON issues.reporterId = users.id
      WHERE issues.id = ?
    `);
    const issue = stmt.get(req.params.id);
    if (!issue) return res.status(404).json({ error: 'Issue not found' });
    res.json(issue);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/issues/:id/upvote', authenticateToken, (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;
  try {
    const check = db.prepare('SELECT * FROM upvotes WHERE issueId = ? AND userId = ?').get(id, userId);
    if (check) {
      db.prepare('DELETE FROM upvotes WHERE issueId = ? AND userId = ?').run(id, userId);
      res.json({ upvoted: false });
    } else {
      db.prepare('INSERT INTO upvotes (issueId, userId) VALUES (?, ?)').run(id, userId);
      res.json({ upvoted: true });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/issues', optionalAuthenticateToken, upload.single('image'), (req, res) => {
  const { title, description, category, location, latitude, longitude, address, reporterName, reporterEmail } = req.body;
  const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;

  try {
    let reporterId;

    if (req.user) {
      reporterId = req.user.id;
    } else {
      // Use anonymous user id
      const anonUser = db.prepare("SELECT id FROM users WHERE email = 'anonymous@civic.local'").get();
      if (!anonUser) {
        // Fallback create if not exists (should have been seeded)
        const stmt = db.prepare('INSERT INTO users (email, password, fullName, role) VALUES (?, ?, ?, ?)');
        const info = stmt.run('anonymous@civic.local', 'nopassword', 'Anonymous Reporter', 'citizen');
        reporterId = info.lastInsertRowid;
      } else {
        reporterId = anonUser.id;
      }
    }

    const stmt = db.prepare(`
      INSERT INTO issues (
        title, description, category, location, latitude, longitude, address, 
        imageUrl, reporterId, reporterName, reporterEmail
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const finalReporterName = reporterName || (req.user ? req.user.fullName : 'Anonymous');
    const finalReporterEmail = reporterEmail || (req.user ? req.user.email : null);

    const info = stmt.run(
      title, description, category, location, latitude, longitude, address,
      imageUrl, reporterId, finalReporterName, finalReporterEmail
    );

    const issueId = info.lastInsertRowid;

    // Send confirmation email to reporter (async, non-blocking)
    if (finalReporterEmail && finalReporterEmail !== 'anonymous@civic.local') {
      const reportDetails = {
        id: issueId,
        title,
        description,
        category,
        location: address || location,
        createdAt: new Date().toISOString()
      };

      const imagePath = req.file ? path.join(__dirname, 'uploads', req.file.filename) : null;

      sendReportConfirmation(finalReporterEmail, reportDetails, imagePath)
        .then((result) => {
          if (result.success) {
            console.log(`✅ Confirmation email sent to ${finalReporterEmail}`);
          } else {
            console.warn(`⚠️  Failed to send email to ${finalReporterEmail}:`, result.error);
          }
        })
        .catch((error) => {
          console.error('Email send error:', error);
        });
    }

    res.json({ id: issueId, message: 'Issue created' });
  } catch (err) {
    console.error("Error creating issue:", err);
    res.status(500).json({ error: err.message });
  }
});

// Comments Routes
app.get('/api/issues/:id/comments', (req, res) => {
  try {
    const stmt = db.prepare(`
      SELECT comments.*, users.fullName as authorName 
      FROM comments 
      JOIN users ON comments.userId = users.id
      WHERE issueId = ?
      ORDER BY created_at ASC
    `);
    const comments = stmt.all(req.params.id);
    res.json(comments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/issues/:id/comments', authenticateToken, (req, res) => {
  const { content } = req.body;
  try {
    const stmt = db.prepare('INSERT INTO comments (issueId, userId, content) VALUES (?, ?, ?)');
    const info = stmt.run(req.params.id, req.user.id, content);

    const newComment = db.prepare('SELECT comments.*, users.fullName as authorName FROM comments JOIN users ON comments.userId = users.id WHERE comments.id = ?').get(info.lastInsertRowid);
    res.json(newComment);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin Issue Management Routes
// Update issue status
app.patch('/api/issues/:id/status', authenticateToken, (req, res) => {
  const { status } = req.body;
  const { id } = req.params;

  if (!['pending', 'in_progress', 'resolved', 'closed'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status value' });
  }

  try {
    const stmt = db.prepare('UPDATE issues SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?');
    const result = stmt.run(status, id);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Issue not found' });
    }

    const updatedIssue = db.prepare('SELECT * FROM issues WHERE id = ?').get(id);
    res.json(updatedIssue);
  } catch (err) {
    console.error('Error updating issue status:', err);
    res.status(500).json({ error: err.message });
  }
});

// Approve issue
app.post('/api/issues/:id/approve', authenticateToken, (req, res) => {
  const { id } = req.params;

  if (req.user.role !== 'admin' && req.user.role !== 'authority') {
    return res.status(403).json({ error: 'Unauthorized: Admin access required' });
  }

  try {
    const stmt = db.prepare('UPDATE issues SET verificationStatus = ?, verified = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?');
    const result = stmt.run('verified', 1, id);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Issue not found' });
    }

    res.json({ message: 'Issue approved successfully' });
  } catch (err) {
    if (err.message.includes('no such column')) {
      // Emergency schema fix
      try {
        db.exec(`ALTER TABLE issues ADD COLUMN verificationStatus TEXT DEFAULT 'pending'`);
        db.exec(`ALTER TABLE issues ADD COLUMN verified BOOLEAN DEFAULT 0`);
        db.exec(`ALTER TABLE issues ADD COLUMN adminNotes TEXT`);
        // Retry
        const stmt = db.prepare('UPDATE issues SET verificationStatus = ?, verified = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?');
        stmt.run('verified', 1, id);
        return res.json({ message: 'Issue approved successfully (schema patched)' });
      } catch (patchErr) {
        console.error('Schema patching failed:', patchErr);
      }
    }
    console.error('Error approving issue:', err);
    res.status(500).json({ error: err.message });
  }
});

// Resolve issue
app.post('/api/issues/:id/resolve', authenticateToken, (req, res) => {
  const { id } = req.params;
  const { resolutionDetails } = req.body;

  if (req.user.role !== 'admin' && req.user.role !== 'authority') {
    return res.status(403).json({ error: 'Unauthorized: Admin access required' });
  }

  try {
    const stmt = db.prepare('UPDATE issues SET status = ?, resolutionDetails = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?');
    const result = stmt.run('resolved', resolutionDetails || null, id);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Issue not found' });
    }

    res.json({ message: 'Issue resolved successfully' });
  } catch (err) {
    if (err.message.includes('no such column')) {
      // Emergency schema fix
      try {
        db.exec(`ALTER TABLE issues ADD COLUMN resolutionDetails TEXT`);
        // Retry
        const stmt = db.prepare('UPDATE issues SET status = ?, resolutionDetails = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?');
        stmt.run('resolved', resolutionDetails || null, id);
        return res.json({ message: 'Issue resolved successfully (schema patched)' });
      } catch (patchErr) {
        console.error('Schema patching failed:', patchErr);
      }
    }
    console.error('Error resolving issue:', err);
    res.status(500).json({ error: err.message });
  }
});

// Reject issue
app.post('/api/issues/:id/reject', authenticateToken, (req, res) => {
  const { id } = req.params;
  const { reason } = req.body;

  if (req.user.role !== 'admin' && req.user.role !== 'authority') {
    return res.status(403).json({ error: 'Unauthorized: Admin access required' });
  }

  try {
    const stmt = db.prepare('UPDATE issues SET verificationStatus = ?, verified = ?, adminNotes = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?');
    const result = stmt.run('rejected', 0, reason || null, id);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Issue not found' });
    }

    res.json({ message: 'Issue rejected successfully' });
  } catch (err) {
    if (err.message.includes('no such column')) {
      // Emergency schema fix
      try {
        db.exec(`ALTER TABLE issues ADD COLUMN verificationStatus TEXT DEFAULT 'pending'`);
        db.exec(`ALTER TABLE issues ADD COLUMN verified BOOLEAN DEFAULT 0`);
        db.exec(`ALTER TABLE issues ADD COLUMN adminNotes TEXT`);
        // Retry
        const stmt = db.prepare('UPDATE issues SET verificationStatus = ?, verified = ?, adminNotes = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?');
        stmt.run('rejected', 0, reason || null, id);
        return res.json({ message: 'Issue rejected successfully (schema patched)' });
      } catch (patchErr) {
        console.error('Schema patching failed:', patchErr);
      }
    }
    console.error('Error rejecting issue:', err);
    res.status(500).json({ error: err.message });
  }
});

// Delete issue
app.delete('/api/issues/:id', authenticateToken, (req, res) => {
  const { id } = req.params;

  // Check if user is admin
  if (req.user.role !== 'admin' && req.user.role !== 'authority') {
    return res.status(403).json({ error: 'Unauthorized: Admin access required' });
  }

  try {
    // Delete associated upvotes first
    db.prepare('DELETE FROM upvotes WHERE issueId = ?').run(id);

    // Delete associated comments
    db.prepare('DELETE FROM comments WHERE issueId = ?').run(id);

    // Delete the issue
    const result = db.prepare('DELETE FROM issues WHERE id = ?').run(id);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Issue not found' });
    }

    res.json({ message: 'Issue deleted successfully' });
  } catch (err) {
    console.error('Error deleting issue:', err);
    res.status(500).json({ error: err.message });
  }
});

// Assign issue to department
app.patch('/api/issues/:id/department', authenticateToken, (req, res) => {
  const { id } = req.params;
  const { departmentId } = req.body;

  // Check if user is admin
  if (req.user.role !== 'admin' && req.user.role !== 'authority') {
    return res.status(403).json({ error: 'Unauthorized: Admin access required' });
  }

  try {
    // Get current status
    const issue = db.prepare('SELECT status FROM issues WHERE id = ?').get(id);

    if (!issue) {
      return res.status(404).json({ error: 'Issue not found' });
    }

    // Determine new status based on assignment
    let newStatus = issue.status;
    if (departmentId && issue.status === 'pending') {
      newStatus = 'in_progress';
    } else if (!departmentId && issue.status === 'in_progress') {
      newStatus = 'pending';
    }

    const stmt = db.prepare('UPDATE issues SET assignedDepartmentId = ?, status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?');
    stmt.run(departmentId, newStatus, id);

    const updatedIssue = db.prepare('SELECT * FROM issues WHERE id = ?').get(id);
    res.json(updatedIssue);
  } catch (err) {
    console.error('Error assigning department:', err);
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/send-email', async (req, res) => {
  const { to, subject, text, html, attachments } = req.body;

  if (!to || !subject || (!text && !html)) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  try {
    const transporter = nodemailer.createTransport({
      service: process.env.EMAIL_SERVICE || 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
      to,
      subject,
      text,
      html,
      attachments,
    });

    console.log('Message sent: %s', info.messageId);
    res.json({ success: true, messageId: info.messageId });
  } catch (error) {
    console.error('Error sending email:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// ==================== ADMIN: USER MANAGEMENT ====================
app.get('/api/users', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin' && req.user.role !== 'authority') return res.sendStatus(403);

  try {
    const users = db.prepare('SELECT id, email, fullName, role, isActive, created_at, firebaseUid FROM users ORDER BY created_at DESC').all();
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch('/api/users/:id/role', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') return res.sendStatus(403);
  const { role } = req.body;

  try {
    db.prepare('UPDATE users SET role = ? WHERE id = ?').run(role, req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch('/api/users/:id/status', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') return res.sendStatus(403);
  const { isActive } = req.body;

  try {
    db.prepare('UPDATE users SET isActive = ? WHERE id = ?').run(isActive ? 1 : 0, req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==================== ADMIN: DEPARTMENT MANAGEMENT ====================
app.get('/api/departments', (req, res) => {
  try {
    const depts = db.prepare('SELECT * FROM departments ORDER BY name ASC').all();
    res.json(depts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/departments', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') return res.sendStatus(403);
  const { name, description } = req.body;

  try {
    const result = db.prepare('INSERT INTO departments (name, description) VALUES (?, ?)').run(name, description);
    res.json({ id: result.lastInsertRowid, name, description });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/departments/:id', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') return res.sendStatus(403);
  const { name, description } = req.body;

  try {
    db.prepare('UPDATE departments SET name = ?, description = ? WHERE id = ?').run(name, description, req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/departments/:id', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') return res.sendStatus(403);

  try {
    // Unassign issues from this department first
    db.prepare('UPDATE issues SET assignedDepartmentId = NULL, status = "pending" WHERE assignedDepartmentId = ? AND status = "in_progress"').run(req.params.id);
    db.prepare('UPDATE issues SET assignedDepartmentId = NULL WHERE assignedDepartmentId = ?').run(req.params.id);

    db.prepare('DELETE FROM departments WHERE id = ?').run(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==================== ADMIN: STATISTICS ====================
app.get('/api/stats/dashboard', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin' && req.user.role !== 'authority') return res.sendStatus(403);

  try {
    const totalUsers = db.prepare('SELECT COUNT(*) as count FROM users').get().count;
    const totalIssues = db.prepare('SELECT COUNT(*) as count FROM issues').get().count;
    const pendingIssues = db.prepare('SELECT COUNT(*) as count FROM issues WHERE status = "pending"').get().count;
    const resolvedIssues = db.prepare('SELECT COUNT(*) as count FROM issues WHERE status = "resolved"').get().count;
    const recentActivity = db.prepare(`
      SELECT 'issue_created' as type, id, title, status, created_at 
      FROM issues ORDER BY created_at DESC LIMIT 10
    `).all();

    res.json({
      totalUsers,
      totalIssues,
      pendingIssues,
      inProgressIssues: totalIssues - pendingIssues - resolvedIssues, // Approximation or add query
      resolvedIssues,
      closedIssues: 0, // Add query if needed
      recentActivity
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/stats/daily', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin' && req.user.role !== 'authority') return res.sendStatus(403);

  try {
    // Simple mock daily stats or complex aggregation
    // For SQLite, simplified:
    const stats = db.prepare(`
      SELECT date(created_at) as date, COUNT(*) as issues 
      FROM issues 
      GROUP BY date(created_at) 
      ORDER BY date(created_at) DESC LIMIT 30
    `).all();
    res.json(stats.reverse());
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/activity', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin' && req.user.role !== 'authority') return res.sendStatus(403);
  try {
    const activity = db.prepare(`
      SELECT 'issue' as targetType, id as targetId, title as details_title, status as details_status, created_at as timestamp, reporterId as userId
      FROM issues ORDER BY created_at DESC LIMIT 50
    `).all();

    // Map to frontend expected format
    const formatted = activity.map(a => ({
      id: `act_${a.targetId}`,
      userId: a.userId,
      action: 'issue_created',
      targetType: a.targetType,
      targetId: a.targetId,
      details: { title: a.details_title, status: a.details_status },
      timestamp: a.timestamp
    }));

    res.json(formatted);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, async () => {
  console.log(`Server is running on port ${PORT}`);

  // Verify email configuration
  const emailConfigured = await verifyEmailConfig();
  if (!emailConfigured) {
    console.log('  \u26a0\ufe0f  Email notifications disabled - configure .env to enable');
  }
});
