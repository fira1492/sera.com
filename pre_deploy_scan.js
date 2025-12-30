const fs = require('fs');
const path = require('path');

const projectRoot = 'c:\\Users\\FIRA\\Desktop\\sera.com';
const foldersToScan = ['client', 'server'];

const sensitiveKeywords = [
    'password', 'secret', 'key', 'token', 'auth', 'cred', 'api_key', 'private', 'ssh'
];

const scanFiles = (dir) => {
    const results = [];
    const files = fs.readdirSync(dir);

    for (const file of files) {
        const fullPath = path.join(dir, file);
        if (fs.statSync(fullPath).isDirectory()) {
            if (file !== 'node_modules' && file !== '.git' && file !== '.next') {
                results.push(...scanFiles(fullPath));
            }
        } else {
            const ext = path.extname(file);
            if (['.js', '.json', '.env', '.html'].includes(ext)) {
                const content = fs.readFileSync(fullPath, 'utf8');

                // Check for hardcoded secrets (simplified)
                sensitiveKeywords.forEach(keyword => {
                    const regex = new RegExp(`${keyword}\\s*[:=]\\s*['"][^'"]+['"]`, 'gi');
                    const matches = content.match(regex);
                    if (matches) {
                        matches.forEach(match => {
                            if (!match.includes('process.env')) {
                                results.push({
                                    file: fullPath,
                                    issue: `Possible hardcoded secret: ${match.substring(0, 50)}...`,
                                    severity: 'high'
                                });
                            }
                        });
                    }
                });

                // Check for dangerous functions
                if (content.includes('eval(')) {
                    results.push({ file: fullPath, issue: 'Use of eval()', severity: 'critical' });
                }
                if (content.includes('innerHTML')) {
                    results.push({ file: fullPath, issue: 'Use of innerHTML (potential XSS)', severity: 'medium' });
                }
            }
        }
    }
    return results;
};

console.log('🔍 Starting Security Scan...');
const findings = scanFiles(projectRoot);

if (findings.length === 0) {
    console.log('✅ No obvious security issues found.');
} else {
    console.log(`⚠️  Found ${findings.length} potential issues:\n`);
    findings.forEach(f => {
        console.log(`[${f.severity.toUpperCase()}] ${f.file}: ${f.issue}`);
    });
}
