const { spawn } = require('child_process');
const path = require('path');

console.log('🚀 Démarrage du serveur de développement...\n');

// Couleurs pour la console
const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m'
};

// Démarrer le backend Express
console.log(`${colors.green}[BACKEND]${colors.reset} Démarrage du serveur Express sur le port 3000...`);
const backend = spawn('node', ['server.js'], {
  stdio: ['inherit', 'pipe', 'pipe'],
  cwd: __dirname,
  env: {
    ...process.env,
    NODE_PATH: path.join(__dirname, '../frontend/node_modules')
  }
});

backend.stdout.on('data', (data) => {
  console.log(`${colors.green}[BACKEND]${colors.reset} ${data.toString().trim()}`);
});

backend.stderr.on('data', (data) => {
  console.log(`${colors.red}[BACKEND ERROR]${colors.reset} ${data.toString().trim()}`);
});

backend.on('error', (err) => {
  console.error(`${colors.red}[BACKEND ERROR]${colors.reset} ${err.message}`);
});

// Attendre un peu que le backend démarre
setTimeout(() => {
  console.log(`\n${colors.cyan}[FRONTEND]${colors.reset} Démarrage de Vite sur le port 5173...`);
  
  const frontend = spawn('npx', ['vite', '--port', '5173', '--strictPort'], {
    stdio: ['inherit', 'pipe', 'pipe'],
    cwd: path.join(__dirname, '../frontend')
  });

  frontend.stdout.on('data', (data) => {
    console.log(`${colors.cyan}[FRONTEND]${colors.reset} ${data.toString().trim()}`);
  });

  frontend.stderr.on('data', (data) => {
    console.log(`${colors.red}[FRONTEND ERROR]${colors.reset} ${data.toString().trim()}`);
  });

  frontend.on('error', (err) => {
    console.error(`${colors.red}[FRONTEND ERROR]${colors.reset} ${err.message}`);
  });

  // Gérer l'arrêt
  process.on('SIGINT', () => {
    console.log(`\n${colors.yellow}[INFO]${colors.reset} Arrêt des serveurs...`);
    backend.kill();
    frontend.kill();
    process.exit(0);
  });

}, 2000);

console.log(`${colors.yellow}[INFO]${colors.reset} Appuyez sur Ctrl+C pour arrêter les serveurs\n`);
