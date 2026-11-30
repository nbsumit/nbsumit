const fs = require('fs');
const path = require('path');

const rootDir = process.cwd();
const distDir = path.join(rootDir, 'dist');

if (!fs.existsSync(distDir)) {
  console.error('Error: dist directory does not exist.');
  process.exit(1);
}

// Vite copies public/ into dist. Keep the Pages custom domain and disable Jekyll
// in the artifact even if those files are missing from public/.
const cnamePath = path.join(distDir, 'CNAME');
const cname = fs.existsSync(cnamePath)
  ? fs.readFileSync(cnamePath, 'utf8').trim()
  : '';
if (cname !== 'nbsumit.com') {
  fs.writeFileSync(cnamePath, 'nbsumit.com\n');
  console.log('✓ Wrote dist/CNAME (nbsumit.com)');
} else {
  console.log('✓ Verified dist/CNAME (nbsumit.com)');
}

fs.writeFileSync(path.join(distDir, '.nojekyll'), '');
console.log('✓ Verified dist/.nojekyll');

const hasEmoji = (text) =>
  /\p{Extended_Pictographic}|\p{Regional_Indicator}/u.test(text.replace(/[\u00A9\u00AE]/g, ''));

function collect(dir) {
  const out = [];
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    if (fs.statSync(p).isDirectory()) out.push(...collect(p));
    else if (/\.(html|js|css)$/.test(p)) out.push(p);
  }
  return out;
}

for (const filePath of collect(distDir)) {
  const content = fs.readFileSync(filePath, 'utf8');
  if (content.includes('—') || content.includes('&mdash;') || content.includes('&#8212;')) {
    console.error(`QA Failure: Em dash found in ${filePath}`);
    process.exit(1);
  }
  if (hasEmoji(content)) {
    console.error(`QA Failure: Emoji found in ${filePath}`);
    process.exit(1);
  }
}
console.log('✓ QA Verified: no em dash or emoji in production HTML, JS and CSS');
