const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const rootDir = process.cwd();

test('Site Invariants & Configuration QA', async (t) => {
  await t.test('CNAME file matches authoritative domain', () => {
    const cnamePath = path.join(rootDir, 'public', 'CNAME');
    assert.ok(fs.existsSync(cnamePath), 'public/CNAME must exist');
    const content = fs.readFileSync(cnamePath, 'utf8').trim();
    assert.equal(content, 'nbsumit.com', 'CNAME must be nbsumit.com');
  });

  await t.test('robots.txt exists and references sitemap', () => {
    const robotsPath = path.join(rootDir, 'public', 'robots.txt');
    assert.ok(fs.existsSync(robotsPath), 'public/robots.txt must exist');
    const content = fs.readFileSync(robotsPath, 'utf8');
    assert.ok(content.includes('Sitemap: https://nbsumit.com/sitemap.xml'), 'robots.txt must reference sitemap');
  });

  await t.test('sitemap.xml exists and has canonical loc', () => {
    const sitemapPath = path.join(rootDir, 'public', 'sitemap.xml');
    assert.ok(fs.existsSync(sitemapPath), 'public/sitemap.xml must exist');
    const content = fs.readFileSync(sitemapPath, 'utf8');
    assert.ok(content.includes('<loc>https://nbsumit.com/</loc>'), 'sitemap.xml must have https://nbsumit.com/');
  });

  await t.test('GitHub Profile README is preserved', () => {
    const readmePath = path.join(rootDir, 'README.md');
    assert.ok(fs.existsSync(readmePath), 'README.md must exist');
    const content = fs.readFileSync(readmePath, 'utf8');
    assert.ok(content.includes('Sumit Sengar'), 'README must identify Sumit Sengar');
    assert.ok(content.includes('hello@nbsumit.com'), 'README must contain official email');
    assert.ok(content.includes('nbsumit.com'), 'README must contain official domain');
  });

  await t.test('index.html contains production SEO & canonical link', () => {
    const indexPath = path.join(rootDir, 'index.html');
    assert.ok(fs.existsSync(indexPath), 'index.html must exist');
    const content = fs.readFileSync(indexPath, 'utf8');
    assert.ok(content.includes('<title>Sumit | Independent Founder & Builder</title>'), 'Title must name Sumit');
    assert.ok(content.includes('https://orbis.nbsumit.com/'), 'Orbis URL must be in the document');
    assert.ok(content.includes('https://orbis3d.nbsumit.com/'), 'Orbis3D URL must be in the document');
    assert.ok(content.includes('https://maps.nbsumit.com/'), 'Orbis Studio URL must be in the document');
    assert.ok(content.includes('https://bittyfy.com'), 'Bittyfy URL must be in the document');
    assert.ok(content.includes('https://applyready.in'), 'ApplyReady URL must be in the document');
    assert.ok(content.includes('https://ekpanna.com'), 'Ekpanna URL must be in the document');
    assert.ok(content.includes('https://gatecsmastery.com'), 'GATE CS Mastery URL must be in the document');
    assert.ok(content.includes('https://da.gatecsmastery.com/'), 'GATE DA Mastery URL must be in the document');
    assert.ok(!content.includes('https://orbisml.nbsumit.com/'), 'OrbisML must not appear in the document');
    assert.ok(!content.includes('OrbisML'), 'OrbisML must not appear in the document');
    assert.ok(content.includes('https://gatecemastery.com'), 'GATE Civil Mastery URL must be in the document');
    assert.ok(!content.includes('https://hymhe.org/'), 'HYMHE must not appear in the document');
    assert.ok(!content.includes('HYMHE'), 'HYMHE must not appear in the document');
    assert.ok(content.includes('https://www.instagram.com/nbsumit/'), 'Instagram profile must be linked');
    assert.ok(content.includes('rel="canonical" href="https://nbsumit.com/"'), 'Canonical link must be present');
    assert.ok(content.includes('Be kind'), 'The motto must be present for no-JS readers');
    assert.ok(!content.includes('\u2014'), 'No em dash in index.html to guarantee postbuild integrity');
    assert.ok(!content.includes('\u2013'), 'No en dash in index.html');
  });

  await t.test('All 9 project screenshots exist in public/work', () => {
    const workFiles = [
      'orbis.webp',
      'orbis3d.webp',
      'orbis-studio.webp',
      'bittyfy.webp',
      'applyready.webp',
      'ekpanna.webp',
      'gate-cs-mastery.webp',
      'gate-da-mastery.webp',
      'gate-ce-mastery.webp',
    ];
    for (const f of workFiles) {
      for (const name of [f, f.replace('.webp', '-960.webp'), f.replace('.webp', '-2400.webp')]) {
        assert.ok(
          fs.existsSync(path.join(rootDir, 'public', 'work', name)),
          `Project screenshot public/work/${name} must exist`
        );
      }
    }
  });

  await t.test('Project data is complete and matches its images', () => {
    const data = fs.readFileSync(path.join(rootDir, 'src', 'data', 'projects.ts'), 'utf8');
    const map = fs.readFileSync(path.join(rootDir, 'src', 'components', 'Orrery.tsx'), 'utf8');
    const ids = [...data.matchAll(/^    id: '([^']+)',\n    name:/gm)].map((m) => m[1]);
    assert.equal(ids.length, 9, 'All 9 projects must be listed');
    for (const id of ids) {
      assert.ok(data.includes(`src: '/work/${id}.webp'`), `${id} must use its own screenshot`);
      assert.ok(new RegExp(`['"]?${id}['"]?: \\d`).test(map), `${id} must have a place on the orbit map`);
    }
    for (const [, src] of data.matchAll(/src: '(\/work\/[^']+)'/g)) {
      assert.ok(fs.existsSync(path.join(rootDir, 'public', src)), `${src} must exist`);
    }
    assert.ok(!data.includes('PENDING'), 'No placeholder copy');
  });

  await t.test('Original brand logo and favicon assets exist', () => {
    const iconFiles = [
      'nb-brand.png',
      'favicon.ico',
      'favicon-32x32.png',
      'favicon-16x16.png',
      'apple-touch-icon.png',
      'android-chrome-192x192.png',
      'android-chrome-512x512.png',
      'site.webmanifest'
    ];
    for (const f of iconFiles) {
      assert.ok(
        fs.existsSync(path.join(rootDir, 'public', f)) || fs.existsSync(path.join(rootDir, f)),
        `Icon asset ${f} must exist`
      );
    }
  });
});
