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
            if (file !== 'node_modules' && file !== '.git' && file !== '.next' && file !== 'temp_3d_site') {
                results.push(...scanFiles(fullPath));
            }
        } else {
            const ext = path.extname(file);
            if (['.js', '.jsx', '.json', '.env', '.html'].includes(ext)) {
                try {
                    const content = fs.readFileSync(fullPath, 'utf8');

                    // Skip template/example files
                    if (fullPath.includes('.example') || fullPath.includes('template')) {
                        continue;
                    }

                    // Check for hardcoded secrets (simplified)
                    sensitiveKeywords.forEach(keyword => {
                        const regex = new RegExp(`${keyword}\\s*[:=]\\s*['"][^'"]+['"]`, 'gi');
                        const matches = content.match(regex);
                        if (matches) {
                            matches.forEach(match => {
                                // Ignore if using process.env, or is comment, or is placeholder
                                if (!match.includes('process.env') &&
                                    !match.includes('YOUR_') &&
                                    !match.includes('your-') &&
                                    !match.includes('<') &&
                                    !match.includes('XXXX') &&
                                    !match.includes('example')) {
                                    results.push({
                                        file: fullPath.replace(projectRoot, ''),
                                        issue: `Possible hardcoded ${keyword}`,
                                        snippet: match.substring(0, 60),
                                        severity: 'HIGH'
                                    });
                                }
                            });
                        }
                    });

                    // Check for dangerous functions
                    if (content.includes('eval(')) {
                        results.push({
                            file: fullPath.replace(projectRoot, ''),
                            issue: 'Use of eval()',
                            snippet: 'eval(...)',
                            severity: 'CRITICAL'
                        });
                    }
                    if (content.includes('innerHTML') && !content.includes('// Safe:')) {
                        results.push({
                            file: fullPath.replace(projectRoot, ''),
                            issue: 'Use of innerHTML (potential XSS)',
                            snippet: 'innerHTML =',
                            severity: 'MEDIUM'
                        });
                    }
                } catch (err) {
                    // Skip files that can't be read
                }
            }
        }
    }
    return results;
};

console.log('🔍 Starting Security Scan...\n');
const findings = scanFiles(projectRoot);

// Write to file
const reportPath = path.join(projectRoot, 'SECURITY_SCAN_REPORT.txt');
let report = '═══════════════════════════════════════════════════════\n';
report += '          SECURITY SCAN REPORT\n';
report += `          ${new Date().toISOString()}\n`;
report += '═══════════════════════════════════════════════════════\n\n';

if (findings.length === 0) {
    report += '✅ No obvious security issues found.\n';
    console.log('✅ No obvious security issues found.');
} else {
    report += `⚠️  Found ${findings.length} potential issues:\n\n`;
    console.log(`⚠️  Found ${findings.length} potential issues:\n`);

    findings.forEach((f, idx) => {
        const line = `${idx + 1}. [${f.severity}] ${f.file}\n   Issue: ${f.issue}\n   Snippet: ${f.snippet}\n\n`;
        report += line;
        console.log(line);
    });
}

report += '\n═══════════════════════════════════════════════════════\n';
report += 'RECOMMENDATIONS:\n';
report += '1. Move all secrets to .env files\n';
report += '2. Replace innerHTML with textContent or safe alternatives\n';
report += '3. Remove any hardcoded credentials\n';
report += '4. Add .env to .gitignore\n';
report += '═══════════════════════════════════════════════════════\n';

fs.writeFileSync(reportPath, report);
console.log(`\n📄 Full report saved to: SECURITY_SCAN_REPORT.txt`);
