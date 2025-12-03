// Script pour le portail géographique de la wilaya de Touggourt

// Attendre que le DOM soit complètement chargé
document.addEventListener('DOMContentLoaded', function() {
    // Initialisation des composants
    initMobileMenu();
    initMap();
    initSmoothScrolling();
    initProjectCards();
});

// Gestion du menu mobile
function initMobileMenu() {
    const menuBtn = document.getElementById('menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    const menuIcon = document.getElementById('menu-icon');
    
    if (menuBtn && mobileMenu) {
        menuBtn.addEventListener('click', () => {
            mobileMenu.classList.toggle('hidden');
            // Animation de l'icône du menu
            if (mobileMenu.classList.contains('hidden')) {
                menuIcon.textContent = '☰';
            } else {
                menuIcon.textContent = '✕';
            }
        });
    }
    
    // Gestion des sous-menus mobiles
    const toggleButtons = document.querySelectorAll('.toggle-btn');
    
    toggleButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const submenu = btn.nextElementSibling;
            const icon = btn.querySelector('.toggle-icon');
            
            // Fermer les autres sous-menus ouverts
            toggleButtons.forEach(otherBtn => {
                if (otherBtn !== btn) {
                    const otherSubmenu = otherBtn.nextElementSibling;
                    const otherIcon = otherBtn.querySelector('.toggle-icon');
                    otherSubmenu.classList.add('hidden');
                    otherBtn.classList.remove('active');
                    if (otherIcon) otherIcon.textContent = '+';
                }
            });
            
            // Basculer l'état du sous-menu actuel
            submenu.classList.toggle('hidden');
            btn.classList.toggle('active');
            
            if (icon) {
                icon.textContent = submenu.classList.contains('hidden') ? '+' : '−';
            }
        });
    });
    
    // Fermer le menu mobile en cliquant à l'extérieur
    document.addEventListener('click', (e) => {
        if (!e.target.closest('header') && !mobileMenu.classList.contains('hidden')) {
            mobileMenu.classList.add('hidden');
            menuIcon.textContent = '☰';
            
            // Fermer tous les sous-menus
            document.querySelectorAll('.toggle-btn').forEach(btn => {
                const submenu = btn.nextElementSibling;
                const icon = btn.querySelector('.toggle-icon');
                submenu.classList.add('hidden');
                btn.classList.remove('active');
                if (icon) icon.textContent = '+';
            });
        }
    });
}

// Initialisation de la carte (version simplifiée pour index.html)
function initMap() {
    // Vérifier si l'élément map existe
    const mapElement = document.getElementById('map');
    if (!mapElement) return;
    
    try {
        // Créer la carte centrée sur la wilaya de Touggourt
        const map = L.map('map').setView([33.1053, 6.0650], 10);
        
        // Couche OpenStreetMap
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        }).addTo(map);
        
        // Ajouter un marqueur pour Touggourt
        L.marker([33.1053, 6.0650]).addTo(map)
            .bindPopup('Wilaya de Touggourt<br>Centre administratif')
            .openPopup();
        
        // Ajouter un contrôle d'échelle
        L.control.scale({imperial: false}).addTo(map);
        
        console.log('Carte simplifiée initialisée avec succès');
    } catch (error) {
        console.error('Erreur lors de l\'initialisation de la carte:', error);
        document.getElementById('map').innerHTML = `
            <div class="flex items-center justify-center h-full bg-gray-100 rounded-lg">
                <div class="text-center p-4">
                    <p class="text-blue-500 font-semibold">Carte de la Wilaya de Touggourt</p>
                    <p class="text-gray-600 mt-2">Centre: 33.1053°N, 6.0650°E</p>
                </div>
            </div>
        `;
    }
}

// Navigation fluide vers les ancres
function initSmoothScrolling() {
    const links = document.querySelectorAll('a[href^="#"]');
    
    links.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                // Fermer le menu mobile si ouvert
                const mobileMenu = document.getElementById('mobile-menu');
                if (mobileMenu && !mobileMenu.classList.contains('hidden')) {
                    mobileMenu.classList.add('hidden');
                    document.getElementById('menu-icon').textContent = '☰';
                }
                
                // Défiler vers l'élément cible
                const headerHeight = document.querySelector('header').offsetHeight;
                const targetPosition = targetElement.getBoundingClientRect().top + window.pageYOffset - headerHeight;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// Initialisation des cartes de projet
function initProjectCards() {
    const projectCards = document.querySelectorAll('.project-card');
    
    projectCards.forEach(card => {
        // Ajouter des écouteurs d'événements pour les interactions
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-5px)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
        });
    });
}