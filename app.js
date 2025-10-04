// Sélecteurs DOM essentiels
const appWindow = document.getElementById('app-window');
const hour = document.getElementById('hour');
const batteryLevel = document.getElementById('battery-level');
const networkType = document.querySelector('.network-type'); 
const signalBars = document.querySelectorAll('.signal-bar');
const homeIndicator = document.getElementById('home-indicator');

// ------------------ FONCTION HOME ------------------

/**
 * Ferme la fenêtre d'application et affiche l'écran d'accueil.
 */
function goToHome() {
    const home = document.getElementById('home');
    
    if (appWindow && home) {
        // L'écran d'accueil doit être affiché en 'flex' comme défini dans le CSS
        home.style.display = 'flex';      
        appWindow.style.display = 'none'; // Masque l'application
    }
}


// ------------------ HEURE ------------------
function updateHour() {
    const date = new Date();
    let hours = date.getHours();
    let minutes = date.getMinutes();

    hours = hours < 10 ? '0' + hours : hours;
    minutes = minutes < 10 ? '0' + minutes : minutes;

    if (hour) {
        hour.innerText = `${hours}:${minutes}`;
    }
}
setInterval(updateHour, 1000);
updateHour();


// ------------------ BATTERIE ------------------
let batteryPercent = 100; 
function updateBattery() {
    batteryPercent -= 0.05; 
    if (batteryPercent < 0) batteryPercent = 100; 

    if (batteryLevel) {
        batteryLevel.style.width = batteryPercent + '%';

        // Logique de couleur
        if (batteryPercent > 50) batteryLevel.style.background = '#4cd964'; 
        else if (batteryPercent > 20) batteryLevel.style.background = 'orange';
        else batteryLevel.style.background = 'red';
    }
}
setInterval(updateBattery, 1000);


// ------------------ RÉSEAU ------------------
function updateNetwork() {
    if (!networkType) return;

    if (!navigator.onLine) {
        networkType.innerText = "❌";
        signalBars.forEach(bar => bar.style.opacity = 0.1);
        return;
    }

    const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;

    if (conn && conn.effectiveType) {
        let type = conn.effectiveType.toUpperCase();
        
        // Affichage type réseau
        networkType.innerText = `(${type.includes('4G') ? '4g' : type})`; 

        // Simuler la puissance du signal
        let signalPower = 4; 
        if (type.includes('2G')) signalPower = 2;
        else if (type.includes('3G')) signalPower = 3;

        signalBars.forEach((bar, index) => {
            bar.style.opacity = index < signalPower ? 1 : 0.3;
        });
    } else {
        // Fallback
        networkType.innerText = '(4g)';
        signalBars.forEach(bar => bar.style.opacity = 1); 
    }
}

// Initialisation et écoute des changements réseau
window.addEventListener('online', updateNetwork);
window.addEventListener('offline', updateNetwork);
const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
if (conn) conn.addEventListener('change', updateNetwork);
updateNetwork();


// ------------------ LANCEMENT DES APPS ------------------

/**
 * Lance l'application spécifiée et gère l'affichage des fenêtres.
 */
function launchApp(appName) {
    if (!appWindow) return;
    
    // Masquer l'écran d'accueil et afficher la fenêtre d'application
    const home = document.getElementById('home');
    if (home) home.style.display = 'none';
    appWindow.style.display = 'block'; 

    appWindow.innerHTML = ''; // Nettoie le contenu précédent
    
    // NOTE: Ceci nécessite un environnement de serveur pour le chargement des modules (ex: Live Server)
    const appPath = `./apps/${appName}.js`;
    
    import(appPath)
        .then(module => module.open(appWindow))
        .catch(err => {
            console.error(`Erreur de chargement de l'application ${appName}:`, err);
            appWindow.innerHTML = `<div style="padding: 40px; text-align: center;">
                <h2>Erreur de chargement</h2>
                <p>Le fichier ${appName}.js est manquant ou contient une erreur.</p>
                <button onclick="goToHome()" style="padding: 10px; margin-top: 15px;">Retour à l'accueil</button>
            </div>`;
        });
}


// ------------------ GESTION DES CLICS ------------------

document.addEventListener('DOMContentLoaded', () => {
    
    // Clic sur l'indicateur pour revenir à l'accueil
    if (homeIndicator) {
        homeIndicator.addEventListener('click', goToHome);
    }

    // Clic sur les icônes d'application
    const appIcons = document.querySelectorAll('.app-icon');
    appIcons.forEach(icon => {
        icon.addEventListener('click', () => {
            const appName = icon.getAttribute('data-app');
            if (appName) {
                launchApp(appName);
            }
        });
    });
});