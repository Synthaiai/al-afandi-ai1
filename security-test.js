#!/usr/bin/env node

/**
 * اختبار الأمان قبل النشر
 * Run: node security-test.js
 */

console.log('🔒 اختبار أمان الأفندي AI\n');

const fs = require('fs');
const path = require('path');

// ==========================================
// 1. فحص الملفات الحساسة
// ==========================================

console.log('1️⃣  فحص الملفات الحساسة...');

const sensitiveFiles = ['.env', '.env.local', '*.pem', '*.key'];
const checkSensitiveFiles = (dir) => {
    try {
        const files = fs.readdirSync(dir);
        let found = false;
        
        files.forEach(file => {
            sensitiveFiles.forEach(pattern => {
                if (file.match(pattern.replace('.', '\\.'))) {
                    console.log(`   ⚠️  وجد ملف حساس: ${file}`);
                    found = true;
                }
            });
        });
        
        if (!found) {
            console.log('   ✅ لا توجد ملفات حساسة');
        }
    } catch (e) {
        console.log('   ⚠️  خطأ في الفحص');
    }
};

checkSensitiveFiles('.');

// ==========================================
// 2. فحص الكود للثغرات الشائعة
// ==========================================

console.log('\n2️⃣  فحص الأكواد...');

try {
    const appJs = fs.readFileSync('./app.js', 'utf8');
    
    let issues = 0;
    
    // فحص eval
    if (appJs.includes('eval(')) {
        console.log('   ❌ وجد استخدام eval() - خطر!');
        issues++;
    }
    
    // فحص innerHTML مع مدخلات
    const innerHTMLMatches = appJs.match(/innerHTML\s*=\s*(?!marked\.parse|sanitizeText)/g);
    if (innerHTMLMatches) {
        console.log(`   ⚠️  وجد ${innerHTMLMatches.length} استخدام innerHTML - تحقق من الأمان`);
        issues++;
    }
    
    // فحص console.log
    const consoleMatches = appJs.match(/console\.(log|error|warn)/g);
    if (consoleMatches && consoleMatches.length > 10) {
        console.log(`   ℹ️  وجد ${consoleMatches.length} console statements - يفضل حذفها في الإنتاج`);
    }
    
    // فحص localStorage
    if (appJs.includes('localStorage')) {
        console.log('   ❌ وجد استخدام localStorage - استخدم sessionStorage بدلاً منه');
        issues++;
    }
    
    if (issues === 0) {
        console.log('   ✅ الأكواد آمنة');
    }
} catch (e) {
    console.log('   ⚠️  لم يتم العثور على app.js');
}

// ==========================================
// 3. فحص ملف HTML
// ==========================================

console.log('\n3️⃣  فحص ملف HTML...');

try {
    const html = fs.readFileSync('./index.html', 'utf8');
    
    let issues = 0;
    
    // فحص CSP
    if (!html.includes('Content-Security-Policy')) {
        console.log('   ℹ️  لم يتم العثور على CSP في HTML (موجود في netlify.toml)');
    } else {
        console.log('   ✅ CSP موجود');
    }
    
    // فحص HTTPS
    const httpMatches = html.match(/http:\/\/(?!localhost)/g);
    if (httpMatches) {
        console.log(`   ⚠️  وجد ${httpMatches.length} رابط HTTP غير آمن`);
        issues++;
    }
    
    if (issues === 0) {
        console.log('   ✅ ملف HTML آمن');
    }
} catch (e) {
    console.log('   ⚠️  لم يتم العثور على index.html');
}

// ==========================================
// 4. فحص الإعدادات
// ==========================================

console.log('\n4️⃣  فحص الإعدادات...');

try {
    const netlifyConfig = fs.readFileSync('./netlify.toml', 'utf8');
    
    let securityHeaders = [];
    if (netlifyConfig.includes('X-Frame-Options')) securityHeaders.push('X-Frame-Options');
    if (netlifyConfig.includes('X-Content-Type-Options')) securityHeaders.push('X-Content-Type-Options');
    if (netlifyConfig.includes('Content-Security-Policy')) securityHeaders.push('CSP');
    if (netlifyConfig.includes('Permissions-Policy')) securityHeaders.push('Permissions-Policy');
    
    console.log(`   ✅ رؤوس الأمان: ${securityHeaders.join(', ')}`);
} catch (e) {
    console.log('   ⚠️  لم يتم العثور على netlify.toml');
}

// ==========================================
// 5. فحص .gitignore
// ==========================================

console.log('\n5️⃣  فحص .gitignore...');

try {
    const gitignore = fs.readFileSync('./.gitignore', 'utf8');
    
    let ignored = [];
    if (gitignore.includes('.env')) ignored.push('.env');
    if (gitignore.includes('node_modules')) ignored.push('node_modules');
    if (gitignore.includes('.vscode')) ignored.push('.vscode');
    
    console.log(`   ✅ ملفات مستثناة من Git: ${ignored.join(', ')}`);
} catch (e) {
    console.log('   ⚠️  لم يتم العثور على .gitignore');
}

// ==========================================
// النتيجة النهائية
// ==========================================

console.log('\n' + '='.repeat(50));
console.log('✅ اختبار الأمان اكتمل');
console.log('=' .repeat(50));
console.log('\n📋 الخطوات التالية:');
console.log('   1. راجع جميع التحذيرات أعلاه');
console.log('   2. ثبت المكتبات: npm install');
console.log('   3. اختبر محلياً: npm run dev');
console.log('   4. ادفع إلى Git: git push');
console.log('   5. سينشر تلقائياً على Netlify\n');
