const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const certsDir = path.join(__dirname, '..', 'certs');

// Créer le dossier certs s'il n'existe pas
if (!fs.existsSync(certsDir)) {
    fs.mkdirSync(certsDir, { recursive: true });
    console.log('📁 Dossier certs créé');
}

const keyPath = path.join(certsDir, 'key.pem');
const certPath = path.join(certsDir, 'cert.pem');

// Vérifier si les certificats existent déjà
if (fs.existsSync(keyPath) && fs.existsSync(certPath)) {
    console.log('✅ Certificats SSL existants trouvés');
    console.log(`   ${keyPath}`);
    console.log(`   ${certPath}`);
    process.exit(0);
}

console.log('🔐 Génération des certificats SSL auto-signés...');

try {
    // Générer la clé privée et le certificat avec OpenSSL
    const opensslCmd = `openssl req -x509 -newkey rsa:4096 -keyout "${keyPath}" -out "${certPath}" -days 365 -nodes -subj "/C=CM/ST=Centre/L=Yaounde/O=Departement Mathematiques/OU=IT/CN=localhost"`;
    
    execSync(opensslCmd, { stdio: 'inherit' });
    
    console.log('✅ Certificats SSL générés avec succès !');
    console.log(`   Clé privée: ${keyPath}`);
    console.log(`   Certificat: ${certPath}`);
    console.log('');
    console.log('💡 Pour activer HTTPS, ajoutez dans votre fichier .env :');
    console.log('   USE_HTTPS=true');
    console.log('');
    console.log('⚠️  Ces certificats sont auto-signés. En production, utilisez des certificats');
    console.log('   valides (Let\'s Encrypt, etc.) ou configurez un reverse proxy (Nginx).');
    
} catch (err) {
    console.error('❌ Erreur lors de la génération des certificats :', err.message);
    console.log('');
    console.log('💡 Assurez-vous qu\'OpenSSL est installé sur votre système :');
    console.log('   - Windows: https://slproweb.com/products/Win32OpenSSL.html');
    console.log('   - Linux: sudo apt-get install openssl');
    console.log('   - macOS: brew install openssl');
    process.exit(1);
}
