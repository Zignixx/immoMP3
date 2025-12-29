require('dotenv').config();
const express = require('express');
const fileUpload = require('express-fileupload');
const session = require('express-session');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3000;
const LOGIN_USER = process.env.LOGIN_USER || 'admin';
const LOGIN_PASSWORD = process.env.LOGIN_PASSWORD || 'password';
const UPLOAD_DIR = path.join(__dirname, 'uploads');

// Ensure uploads directory exists
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(fileUpload({
  limits: { fileSize: 500 * 1024 * 1024 }, // 500 MB max
  abortOnLimit: true
}));
app.use(session({
  secret: process.env.SESSION_SECRET || 'immo-mp3-secret-key-change-this',
  resave: false,
  saveUninitialized: false,
  cookie: { 
    secure: false,
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}));

// Serve static files
app.use(express.static('public'));

// Auth middleware
const requireAuth = (req, res, next) => {
  if (req.session.authenticated) {
    next();
  } else {
    res.status(401).json({ error: 'Unauthorized' });
  }
};

// Routes
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  
  if (username === LOGIN_USER && password === LOGIN_PASSWORD) {
    req.session.authenticated = true;
    res.json({ success: true });
  } else {
    res.status(401).json({ error: 'Invalid credentials' });
  }
});

app.post('/api/logout', (req, res) => {
  req.session.destroy();
  res.json({ success: true });
});

app.get('/api/check-auth', (req, res) => {
  res.json({ authenticated: !!req.session.authenticated });
});

app.post('/api/upload', requireAuth, (req, res) => {
  if (!req.files || !req.files.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  const file = req.files.file;
  
  // Check if it's an MP3 file
  if (!file.name.toLowerCase().endsWith('.mp3')) {
    return res.status(400).json({ error: 'Only MP3 files are allowed' });
  }

  // Generate unique filename
  const fileId = crypto.randomBytes(16).toString('hex');
  const filename = `${fileId}.mp3`;
  const filepath = path.join(UPLOAD_DIR, filename);

  // Save file
  file.mv(filepath, (err) => {
    if (err) {
      console.error('Upload error:', err);
      return res.status(500).json({ error: 'Failed to upload file' });
    }

    // Generate public link
    const protocol = req.protocol;
    const host = req.get('host');
    const publicLink = `${protocol}://${host}/f/${fileId}`;

    res.json({ 
      success: true, 
      link: publicLink,
      filename: file.name
    });
  });
});

app.get('/api/files', requireAuth, (req, res) => {
  fs.readdir(UPLOAD_DIR, (err, files) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to read files' });
    }

    const fileList = files.filter(f => f.endsWith('.mp3')).map(filename => {
      const filepath = path.join(UPLOAD_DIR, filename);
      const stats = fs.statSync(filepath);
      const fileId = filename.replace('.mp3', '');
      
      return {
        id: fileId,
        filename: filename,
        size: stats.size,
        created: stats.birthtime,
        link: `${req.protocol}://${req.get('host')}/f/${fileId}`
      };
    });

    res.json(fileList);
  });
});

app.delete('/api/files/:id', requireAuth, (req, res) => {
  const fileId = req.params.id;
  const filepath = path.join(UPLOAD_DIR, `${fileId}.mp3`);

  if (!fs.existsSync(filepath)) {
    return res.status(404).json({ error: 'File not found' });
  }

  fs.unlink(filepath, (err) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to delete file' });
    }
    res.json({ success: true });
  });
});

// Public file access (no auth required)
app.get('/f/:id', (req, res) => {
  const fileId = req.params.id;
  const filepath = path.join(UPLOAD_DIR, `${fileId}.mp3`);

  if (!fs.existsSync(filepath)) {
    return res.status(404).send('File not found');
  }

  // Set headers for direct MP3 streaming
  res.setHeader('Content-Type', 'audio/mpeg');
  res.setHeader('Accept-Ranges', 'bytes');
  
  // Stream the file
  const stream = fs.createReadStream(filepath);
  stream.pipe(res);
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Login: ${LOGIN_USER}`);
});
