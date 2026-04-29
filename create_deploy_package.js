#!/usr/bin/env node

/**
 * DEPLOYMENT PACKAGE CREATOR
 * Creates a production-ready package for cPanel deployment
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const ROOT = 'c:\\Users\\FIRA\\Desktop\\sera.com';
const DEPLOY_DIR = path.join(ROOT, 'deploy_package');

console.log('🚀 Sera Inventory - Deployment Package Creator\n');

// Create deployment directory
if (fs.existsSync(DEPLOY_DIR)) {
    console.log('📁 Clearing old deployment package...');
    fs.rmSync(DEPLOY_DIR, { recursive: true, force: true });
}

fs.mkdirSync(DEPLOY_DIR, { recursive: true });
fs.mkdirSync(path.join(DEPLOY_DIR, 'backend'), { recursive: true });
fs.mkdirSync(path.join(DEPLOY_DIR, 'frontend'), { recursive: true });
fs.mkdirSync(path.join(DEPLOY_DIR, 'database'), { recursive: true });
fs.mkdirSync(path.join(DEPLOY_DIR, 'docs'), { recursive: true });

console.log('✅ Created deployment directories\n');

// Copy Backend Files
console.log('📦 Copying backend files...');
const backendFiles = [
    'server.js',
    'package.json',
    'package-lock.json',
    '.env.example'
];

const backendDirs = [
    'controllers',
    'routes',
    'middleware',
    'config',
    'utils',
    'models'
];

backendFiles.forEach(file => {
    const src = path.join(ROOT, 'server', file);
    if (fs.existsSync(src)) {
        fs.copyFileSync(src, path.join(DEPLOY_DIR, 'backend', file));
        console.log(`  ✓ ${file}`);
    }
});

backendDirs.forEach(dir => {
    const src = path.join(ROOT, 'server', dir);
    if (fs.existsSync(src)) {
        copyDirRecursive(src, path.join(DEPLOY_DIR, 'backend', dir));
        console.log(`  ✓ ${dir}/`);
    }
});

// Copy Database Files
console.log('\n📦 Copying database files...');
const dbFiles = ['schema.sql', 'setup-local.sql'];
dbFiles.forEach(file => {
    const src = path.join(ROOT, 'server', 'database', file);
    if (fs.existsSync(src)) {
        fs.copyFileSync(src, path.join(DEPLOY_DIR, 'database', file));
        console.log(`  ✓ ${file}`);
    }
});

// Copy migrations
const migrationsDir = path.join(ROOT, 'server', 'database', 'migrations');
if (fs.existsSync(migrationsDir)) {
    copyDirRecursive(migrationsDir, path.join(DEPLOY_DIR, 'database', 'migrations'));
    console.log(`  ✓ migrations/`);
}

// Copy Documentation
console.log('\n📦 Copying documentation...');
const docs = [
    'CPANEL_DEPLOYMENT.md',
    'DEPLOYMENT.md',
    'FINAL_DEPLOYMENT_CHECKLIST.md',
    'QUICKSTART.md',
    'README.md',
    'TELEGRAM_SETUP.md',
    'SECURITY_SCAN_REPORT.txt'
];

docs.forEach(doc => {
    const src = path.join(ROOT, doc);
    if (fs.existsSync(src)) {
        fs.copyFileSync(src, path.join(DEPLOY_DIR, 'docs', doc));
        console.log(`  ✓ ${doc}`);
    }
});

// Build Frontend (if needed)
console.log('\n📦 Frontend build instructions...');
console.log('  ℹ️  Frontend should be built locally:');
console.log('     cd client');
console.log('     npm install');
console.log('     npm run build');
console.log('  ℹ️  Upload contents of client/out/ to cPanel public_html/');

// Create deployment instructions
const instructions = `
╔═══════════════════════════════════════════════════════════════╗
║         SERA INVENTORY - DEPLOYMENT PACKAGE                   ║
║         Ready for cPanel Upload                               ║
╚═══════════════════════════════════════════════════════════════╝

📦 Package Contents:
├── backend/          → Upload to ~/sera-inventory.com/backend/
├── database/         → Use schema.sql in phpMyAdmin
├── docs/             → Deployment guides
└── README_DEPLOY.txt → This file

🚀 QUICK START:

1. DATABASE SETUP (cPanel → MySQL Databases)
   ✓ Create database: serainve_inventory
   ✓ Create user: serainve_admin
   ✓ Grant ALL PRIVILEGES
   ✓ Import: database/schema.sql via phpMyAdmin

2. BACKEND DEPLOYMENT (Upload via File Manager or FTP)
   ✓ Upload backend/ contents to ~/sera-inventory.com/backend/
   ✓ Create .env file (use backend/.env.example as template)
   ✓ Setup Node.js App in cPanel:
     - App root: ~/sera-inventory.com/backend
     - Startup: server.js
     - Version: Node 18.x or 20.x LTS
   ✓ Run: npm install --production
   ✓ Start the application

3. FRONTEND DEPLOYMENT
   ✓ On your local machine:
     cd client
     npm install
     npm run build
   ✓ Upload client/out/ contents to ~/public_html/
   ✓ Create .htaccess file (see docs/CPANEL_DEPLOYMENT.md)

4. SSL CERTIFICATE
   ✓ Enable AutoSSL in cPanel → SSL/TLS Status

5. VERIFICATION
   ✓ Test: https://sera-inventory.com/api/health
   ✓ Test: https://sera-inventory.com
   ✓ Register test user
   ✓ Test payment flow

📋 FULL GUIDE: See docs/FINAL_DEPLOYMENT_CHECKLIST.md

⚠️  IMPORTANT:
- Update .env with production credentials
- Set NODE_ENV=production
- Use production Chapa API keys
- Configure email SMTP settings
- Test all features before going live

🔧 SUPPORT:
- Documentation in docs/ folder
- Check SECURITY_SCAN_REPORT.txt for any issues
- Refer to CPANEL_DEPLOYMENT.md for detailed steps

✅ Package Created: ${new Date().toISOString()}
`;

fs.writeFileSync(path.join(DEPLOY_DIR, 'README_DEPLOY.txt'), instructions);

// Create .htaccess template
const htaccess = `# Force HTTPS
RewriteEngine On
RewriteCond %{HTTPS} off
RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]

# Enable CORS
Header set Access-Control-Allow-Origin "*"
Header set Access-Control-Allow-Methods "GET, POST, PUT, DELETE, OPTIONS"
Header set Access-Control-Allow-Headers "Content-Type, Authorization"

# Compression
<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/html text/plain text/xml text/css text/javascript application/javascript application/json
</IfModule>

# Caching
<IfModule mod_expires.c>
  ExpiresActive On
  ExpiresByType image/jpg "access plus 1 year"
  ExpiresByType image/jpeg "access plus 1 year"
  ExpiresByType image/png "access plus 1 year"
  ExpiresByType image/webp "access plus 1 year"
  ExpiresByType text/css "access plus 1 month"
  ExpiresByType application/javascript "access plus 1 month"
</IfModule>

# Security Headers
Header set X-Content-Type-Options "nosniff"
Header set X-Frame-Options "SAMEORIGIN"
Header set X-XSS-Protection "1; mode=block"

# Next.js Static Routes
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule ^(.*)$ index.html [L]
`;

fs.writeFileSync(path.join(DEPLOY_DIR, '.htaccess.template'), htaccess);

console.log('\n✅ Deployment package created successfully!\n');
console.log('📂 Location:', DEPLOY_DIR);
console.log('📄 Read:', path.join(DEPLOY_DIR, 'README_DEPLOY.txt'));
console.log('\n🎉 Ready to deploy to cPanel!\n');

// Helper function to copy directory recursively
function copyDirRecursive(src, dest) {
    if (!fs.existsSync(dest)) {
        fs.mkdirSync(dest, { recursive: true });
    }

    const entries = fs.readdirSync(src, { withFileTypes: true });

    for (const entry of entries) {
        const srcPath = path.join(src, entry.name);
        const destPath = path.join(dest, entry.name);

        if (entry.isDirectory()) {
            copyDirRecursive(srcPath, destPath);
        } else {
            fs.copyFileSync(srcPath, destPath);
        }
    }
}
