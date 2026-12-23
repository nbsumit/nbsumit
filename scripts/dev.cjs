const { spawn } = require('child_process');

// Spawn vite dev server
const isWindows = process.platform === 'win32';
const cmd = isWindows ? 'npx.cmd' : 'npx';
const child = spawn(cmd, ['vite'], { stdio: 'inherit', shell: true });

child.on('close', (code) => {
  process.exit(code || 0);
});
