// DOM Elements
const loginPage = document.getElementById('loginPage');
const mainPage = document.getElementById('mainPage');
const loginForm = document.getElementById('loginForm');
const loginError = document.getElementById('loginError');
const uploadForm = document.getElementById('uploadForm');
const fileInput = document.getElementById('fileInput');
const uploadArea = document.getElementById('uploadArea');
const uploadBtn = document.getElementById('uploadBtn');
const uploadStatus = document.getElementById('uploadStatus');
const linkResult = document.getElementById('linkResult');
const publicLink = document.getElementById('publicLink');
const copyBtn = document.getElementById('copyBtn');
const uploadedFilename = document.getElementById('uploadedFilename');
const filesList = document.getElementById('filesList');
const logoutBtn = document.getElementById('logoutBtn');
const refreshBtn = document.getElementById('refreshBtn');

// Check authentication on load
checkAuth();

// Login Form
loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    loginError.textContent = '';
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    
    try {
        const response = await fetch('/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        
        if (response.ok) {
            showMainPage();
        } else {
            loginError.textContent = 'Invalid username or password';
        }
    } catch (error) {
        loginError.textContent = 'Login failed. Please try again.';
    }
});

// Logout
logoutBtn.addEventListener('click', async () => {
    await fetch('/api/logout', { method: 'POST' });
    showLoginPage();
});

// Upload Form
uploadForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const file = fileInput.files[0];
    if (!file) {
        showStatus('Please select a file', 'error');
        return;
    }
    
    if (!file.name.toLowerCase().endsWith('.mp3')) {
        showStatus('Only MP3 files are allowed', 'error');
        return;
    }
    
    const formData = new FormData();
    formData.append('file', file);
    
    uploadBtn.disabled = true;
    showStatus('Uploading...', 'loading');
    linkResult.style.display = 'none';
    
    try {
        const response = await fetch('/api/upload', {
            method: 'POST',
            body: formData
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showStatus('Upload successful!', 'success');
            publicLink.value = data.link;
            uploadedFilename.textContent = `Filename: ${data.filename}`;
            linkResult.style.display = 'block';
            fileInput.value = '';
            loadFiles();
        } else {
            showStatus(data.error || 'Upload failed', 'error');
        }
    } catch (error) {
        showStatus('Upload failed. Please try again.', 'error');
    } finally {
        uploadBtn.disabled = false;
    }
});

// Copy Link Button
copyBtn.addEventListener('click', () => {
    publicLink.select();
    document.execCommand('copy');
    
    const originalText = copyBtn.textContent;
    copyBtn.textContent = 'Copied!';
    setTimeout(() => {
        copyBtn.textContent = originalText;
    }, 2000);
});

// Drag & Drop
uploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadArea.classList.add('dragover');
});

uploadArea.addEventListener('dragleave', () => {
    uploadArea.classList.remove('dragover');
});

uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadArea.classList.remove('dragover');
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
        fileInput.files = files;
    }
});

// Refresh Files List
refreshBtn.addEventListener('click', loadFiles);

// Functions
async function checkAuth() {
    try {
        const response = await fetch('/api/check-auth');
        const data = await response.json();
        
        if (data.authenticated) {
            showMainPage();
        } else {
            showLoginPage();
        }
    } catch (error) {
        showLoginPage();
    }
}

function showLoginPage() {
    loginPage.style.display = 'block';
    mainPage.style.display = 'none';
    document.getElementById('username').value = '';
    document.getElementById('password').value = '';
    loginError.textContent = '';
}

function showMainPage() {
    loginPage.style.display = 'none';
    mainPage.style.display = 'block';
    loadFiles();
}

function showStatus(message, type) {
    uploadStatus.textContent = message;
    uploadStatus.className = type;
    uploadStatus.style.display = 'block';
    
    if (type !== 'loading') {
        setTimeout(() => {
            uploadStatus.style.display = 'none';
        }, 5000);
    }
}

async function loadFiles() {
    try {
        const response = await fetch('/api/files');
        const files = await response.json();
        
        if (files.length === 0) {
            filesList.innerHTML = '<div class="empty-state">No files uploaded yet</div>';
            return;
        }
        
        filesList.innerHTML = files
            .sort((a, b) => new Date(b.created) - new Date(a.created))
            .map(file => {
                const size = formatFileSize(file.size);
                const date = new Date(file.created).toLocaleString('de-DE');
                
                return `
                    <div class="file-item">
                        <div class="file-info">
                            <div class="file-name">🎵 ${file.filename}</div>
                            <div class="file-meta">${size} • ${date}</div>
                        </div>
                        <div class="file-actions">
                            <a href="${file.link}" target="_blank" class="btn-link">Open</a>
                            <button class="btn-delete" onclick="deleteFile('${file.id}')">Delete</button>
                        </div>
                    </div>
                `;
            })
            .join('');
    } catch (error) {
        filesList.innerHTML = '<div class="empty-state">Failed to load files</div>';
    }
}

async function deleteFile(id) {
    if (!confirm('Are you sure you want to delete this file?')) {
        return;
    }
    
    try {
        const response = await fetch(`/api/files/${id}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            loadFiles();
        } else {
            alert('Failed to delete file');
        }
    } catch (error) {
        alert('Failed to delete file');
    }
}

function formatFileSize(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}
