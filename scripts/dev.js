// Levanta Vite y luego Electron en modo desarrollo
const { spawn } = require('child_process');

function run(cmd, args, env) {
  const child = spawn(cmd, args, {
    stdio: 'inherit',
    shell: true,
    env: { ...process.env, ...env }
  });
  child.on('exit', (code) => {
    if (code !== 0) process.exit(code);
  });
  return child;
}

const isWin = process.platform === 'win32';
const npm = isWin ? 'npm.cmd' : 'npm';

const vite = run(npm, ['run', 'dev']);

// Espera un poco a que Vite arranque y lanza Electron apuntando al dev server
setTimeout(() => {
  run(npm, ['start'], { VITE_DEV_SERVER_URL: 'http://localhost:5173' });
}, 4000);

process.on('exit', () => {
  vite.kill();
});
