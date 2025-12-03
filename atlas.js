// Script pour l'Atlas Cartographique de la Wilaya de Touggourt

// Variables globales
let map;
let loadedLayers = [];
let activeBaseLayer = 'osm';
let coordinateDisplayInterval;

// Initialisation de l'application
document.addEventListener('DOMContentLoaded', function() {
    initMap();
    initMobileMenu();
    initEventListeners();
    initCoordinateDisplay();
    loadSavedMaps();
});

// Initialisation de la carte Leaflet
function initMap() {
    // Créer la carte centrée sur la wilaya de Touggourt
    map = L.map('map', {
        center: [33.1053, 6.0650],
        zoom: 10,
        zoomControl: true
    });

    // Couche OSM
    const osm = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: "© OpenStreetMap"
    }).addTo(map);

    // Couche Satellite (ESRI)
    const satellite = L.tileLayer(
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", 
        { attribution: "Tiles © Esri" }
    );

    // Couche Topographique
    const topo = L.tileLayer(
        "https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",
        { attribution: "© OpenTopoMap" }
    );

    // Couche Relief (Stamen Terrain)
    const terrain = L.tileLayer(
        "https://stamen-tiles.a.ssl.fastly.net/terrain/{z}/{x}/{y}.jpg",
        { attribution: "Map tiles by Stamen Design" }
    );

    // Stocker les couches de base
    window.baseLayers = {
        "OpenStreetMap": osm,
        "Satellite": satellite,
        "Topographique": topo,
        "Relief": terrain
    };

    // Contrôle des couches
    L.control.layers(window.baseLayers, {}).addTo(map);
    
    // Ajouter un contrôle d'échelle
    L.control.scale({imperial: false}).addTo(map);
    
    console.log('Atlas cartographique initialisé avec succès');
}

// Initialisation du menu mobile
function initMobileMenu() {
    const menuBtn = document.getElementById('menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    const menuIcon = document.getElementById('menu-icon');
    
    if (menuBtn && mobileMenu) {
        menuBtn.addEventListener('click', () => {
            mobileMenu.classList.toggle('hidden');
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
            
            toggleButtons.forEach(otherBtn => {
                if (otherBtn !== btn) {
                    const otherSubmenu = otherBtn.nextElementSibling;
                    const otherIcon = otherBtn.querySelector('.toggle-icon');
                    otherSubmenu.classList.add('hidden');
                    otherBtn.classList.remove('active');
                    if (otherIcon) otherIcon.textContent = '+';
                }
            });
            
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

// Initialisation des écouteurs d'événements
function initEventListeners() {
    // Bouton d'upload
    document.getElementById('uploadBtn').addEventListener('click', uploadMaps);
    
    // Boutons de contrôle de la carte
    document.getElementById('toggleSatelliteBtn').addEventListener('click', () => toggleBaseLayer('satellite'));
    document.getElementById('toggleTopoBtn').addEventListener('click', () => toggleBaseLayer('topo'));
    document.getElementById('toggleTerrainBtn').addEventListener('click', () => toggleBaseLayer('terrain'));
    document.getElementById('fullscreenBtn').addEventListener('click', toggleFullscreen);
    
    // Boutons d'outils
    document.getElementById('clearAllBtn').addEventListener('click', clearAllMaps);
    document.getElementById('exportAtlasBtn').addEventListener('click', exportAtlas);
    document.getElementById('saveAtlasBtn').addEventListener('click', saveAtlas);
    document.getElementById('printAtlasBtn').addEventListener('click', printAtlas);
}

// Initialisation de l'affichage des coordonnées
function initCoordinateDisplay() {
    coordinateDisplayInterval = setInterval(updateCoordinateDisplay, 100);
    map.on('mousemove', updateCoordinateDisplay);
    map.on('zoomend', updateCoordinateDisplay);
}

// Mettre à jour l'affichage des coordonnées
function updateCoordinateDisplay(e) {
    const center = map.getCenter();
    const zoom = map.getZoom();
    
    document.getElementById('latDisplay').textContent = center.lat.toFixed(6);
    document.getElementById('lngDisplay').textContent = center.lng.toFixed(6);
    document.getElementById('zoomDisplay').textContent = zoom;
    
    // Calculer l'échelle approximative
    const scale = calculateScale(zoom);
    document.getElementById('scaleDisplay').textContent = scale;
    
    // Si un événement de souris est fourni, afficher les coordonnées du curseur
    if (e && e.latlng) {
        const mouseLat = e.latlng.lat.toFixed(6);
        const mouseLng = e.latlng.lng.toFixed(6);
        // Vous pouvez ajouter un affichage pour les coordonnées de la souris si nécessaire
    }
}

// Calculer l'échelle approximative
function calculateScale(zoom) {
    const scales = {
        5: "1:5,000,000",
        6: "1:2,500,000",
        7: "1:1,000,000",
        8: "1:500,000",
        9: "1:250,000",
        10: "1:100,000",
        11: "1:50,000",
        12: "1:25,000",
        13: "1:10,000",
        14: "1:5,000",
        15: "1:2,500",
        16: "1:1,000",
        17: "1:500",
        18: "1:250"
    };
    
    return scales[zoom] || "1:100,000";
}

// Upload des cartes
function uploadMaps() {
    const files = {
        geotiff: document.getElementById('geotiffInput').files[0],
        geojson: document.getElementById('geojsonInput').files[0],
        shapefile: document.getElementById('shapefileInput').files[0],
        image: document.getElementById('imageInput').files[0]
    };
    
    let uploadCount = 0;
    
    // Afficher un indicateur de chargement
    const uploadBtn = document.getElementById('uploadBtn');
    const originalText = uploadBtn.innerHTML;
    uploadBtn.innerHTML = '<span class="loading"></span> Chargement...';
    uploadBtn.disabled = true;
    
    // Traiter chaque type de fichier
    if (files.geotiff) {
        uploadCount++;
        loadGeoTIFF(files.geotiff).finally(() => checkUploadComplete());
    }
    
    if (files.geojson) {
        uploadCount++;
        loadGeoJSON(files.geojson).finally(() => checkUploadComplete());
    }
    
    if (files.shapefile) {
        uploadCount++;
        loadShapefile(files.shapefile).finally(() => checkUploadComplete());
    }
    
    if (files.image) {
        uploadCount++;
        loadImageWithCoords(files.image).finally(() => checkUploadComplete());
    }
    
    // Si aucun fichier n'a été sélectionné
    if (uploadCount === 0) {
        showNotification('Veuillez sélectionner au moins un fichier', 'warning');
        uploadBtn.innerHTML = originalText;
        uploadBtn.disabled = false;
    }
    
    function checkUploadComplete() {
        uploadCount--;
        if (uploadCount === 0) {
            // Réinitialiser le bouton
            uploadBtn.innerHTML = originalText;
            uploadBtn.disabled = false;
            
            // Réinitialiser les champs de fichier
            document.getElementById('geotiffInput').value = '';
            document.getElementById('geojsonInput').value = '';
            document.getElementById('shapefileInput').value = '';
            document.getElementById('imageInput').value = '';
            
            showNotification('Cartes chargées avec succès', 'success');
        }
    }
}

// Charger un fichier GeoTIFF
async function loadGeoTIFF(file) {
    try {
        showNotification('Le chargement de GeoTIFF nécessite des bibliothèques supplémentaires', 'info');
        
        // Pour l'instant, nous allons simuler le chargement
        // Dans une implémentation réelle, vous utiliserez georaster et georaster-layer-for-leaflet
        
        return false;
    } catch (error) {
        console.error('Erreur lors du chargement du GeoTIFF:', error);
        showNotification(`Erreur lors du chargement de ${file.name}`, 'error');
        return false;
    }
}

// Charger un fichier GeoJSON
async function loadGeoJSON(file) {
    try {
        const text = await file.text();
        const geojson = JSON.parse(text);
        
        const layer = L.geoJSON(geojson, {
            style: function(feature) {
                return getStyleForFeature(feature);
            },
            pointToLayer: function(feature, latlng) {
                return L.circleMarker(latlng, {
                    radius: 6,
                    fillColor: '#00cc66',
                    color: '#000',
                    weight: 1,
                    opacity: 1,
                    fillOpacity: 0.8
                });
            },
            onEachFeature: function(feature, layer) {
                addPopupToFeature(feature, layer);
            }
        }).addTo(map);
        
        // Stocker la couche
        loadedLayers.push({
            name: file.name,
            type: 'geojson',
            layer: layer,
            file: file,
            geojson: geojson
        });
        
        // Ajuster la vue
        map.fitBounds(layer.getBounds());
        
        // Mettre à jour la liste des couches
        updateLayersList();
        
        return true;
    } catch (error) {
        console.error('Erreur lors du chargement du GeoJSON:', error);
        showNotification(`Erreur lors du chargement de ${file.name}`, 'error');
        return false;
    }
}

// Charger un shapefile
async function loadShapefile(file) {
    try {
        if (!file.name.endsWith('.zip')) {
            showNotification('Le shapefile doit être un fichier ZIP', 'error');
            return false;
        }
        
        const arrayBuffer = await file.arrayBuffer();
        
        shp(arrayBuffer).then(function(geojson) {
            const layer = L.geoJSON(geojson, {
                style: function(feature) {
                    return getStyleForFeature(feature);
                },
                pointToLayer: function(feature, latlng) {
                    return L.circleMarker(latlng, {
                        radius: 6,
                        fillColor: '#00cc66',
                        color: '#000',
                        weight: 1,
                        opacity: 1,
                        fillOpacity: 0.8
                    });
                },
                onEachFeature: function(feature, layer) {
                    addPopupToFeature(feature, layer);
                }
            }).addTo(map);
            
            // Stocker la couche
            loadedLayers.push({
                name: file.name.replace('.zip', ''),
                type: 'shapefile',
                layer: layer,
                file: file,
                geojson: geojson
            });
            
            // Ajuster la vue
            map.fitBounds(layer.getBounds());
            
            // Mettre à jour la liste des couches
            updateLayersList();
        }).catch(function(error) {
            console.error('Erreur lors du chargement du shapefile:', error);
            showNotification(`Erreur lors du chargement de ${file.name}`, 'error');
        });
        
        return true;
    } catch (error) {
        console.error('Erreur lors du chargement du shapefile:', error);
        showNotification(`Erreur lors du chargement de ${file.name}`, 'error');
        return false;
    }
}

// Charger une image avec coordonnées (interface simple)
async function loadImageWithCoords(file) {
    try {
        // Demander à l'utilisateur les coordonnées de l'image
        const bounds = await promptForImageBounds();
        
        if (!bounds) {
            showNotification('Chargement de l\'image annulé', 'info');
            return false;
        }
        
        // Créer une URL pour l'image
        const url = URL.createObjectURL(file);
        
        // Créer une couche d'image avec les coordonnées
        const layer = L.imageOverlay(url, bounds, {
            opacity: 0.8
        }).addTo(map);
        
        // Stocker la couche
        loadedLayers.push({
            name: file.name,
            type: 'image',
            layer: layer,
            file: file,
            bounds: bounds
        });
        
        // Ajuster la vue
        map.fitBounds(bounds);
        
        // Mettre à jour la liste des couches
        updateLayersList();
        
        return true;
    } catch (error) {
        console.error('Erreur lors du chargement de l\'image:', error);
        showNotification(`Erreur lors du chargement de ${file.name}`, 'error');
        return false;
    }
}

// Demander les coordonnées de l'image
function promptForImageBounds() {
    return new Promise((resolve) => {
        // Créer une boîte de dialogue simple
        const dialog = document.createElement('div');
        dialog.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
        dialog.innerHTML = `
            <div class="bg-white rounded-lg p-6 max-w-md w-full mx-4">
                <h3 class="text-lg font-semibold text-gray-800 mb-4">Définir les coordonnées de l'image</h3>
                <p class="text-sm text-gray-600 mb-4">Entrez les coordonnées des coins de l'image (en degrés décimaux)</p>
                
                <div class="space-y-3">
                    <div class="grid grid-cols-2 gap-3">
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-1">Nord-Ouest Latitude</label>
                            <input type="number" step="any" id="nwLat" class="w-full border border-gray-300 p-2 rounded" value="33.2">
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-1">Nord-Ouest Longitude</label>
                            <input type="number" step="any" id="nwLng" class="w-full border border-gray-300 p-2 rounded" value="6.0">
                        </div>
                    </div>
                    
                    <div class="grid grid-cols-2 gap-3">
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-1">Sud-Est Latitude</label>
                            <input type="number" step="any" id="seLat" class="w-full border border-gray-300 p-2 rounded" value="33.0">
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-1">Sud-Est Longitude</label>
                            <input type="number" step="any" id="seLng" class="w-full border border-gray-300 p-2 rounded" value="6.2">
                        </div>
                    </div>
                </div>
                
                <div class="mt-6 flex justify-end space-x-3">
                    <button id="cancelBtn" class="px-4 py-2 border border-gray-300 rounded text-gray-700 hover:bg-gray-50">
                        Annuler
                    </button>
                    <button id="confirmBtn" class="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
                        Confirmer
                    </button>
                </div>
            </div>
        `;
        
        document.body.appendChild(dialog);
        
        // Gérer les événements
        document.getElementById('cancelBtn').addEventListener('click', () => {
            document.body.removeChild(dialog);
            resolve(null);
        });
        
        document.getElementById('confirmBtn').addEventListener('click', () => {
            const nwLat = parseFloat(document.getElementById('nwLat').value);
            const nwLng = parseFloat(document.getElementById('nwLng').value);
            const seLat = parseFloat(document.getElementById('seLat').value);
            const seLng = parseFloat(document.getElementById('seLng').value);
            
            if (isNaN(nwLat) || isNaN(nwLng) || isNaN(seLat) || isNaN(seLng)) {
                showNotification('Veuillez entrer des coordonnées valides', 'error');
                return;
            }
            
            const bounds = [[seLat, nwLng], [nwLat, seLng]];
            
            document.body.removeChild(dialog);
            resolve(bounds);
        });
    });
}

// Obtenir le style pour une entité
function getStyleForFeature(feature) {
    const geomType = feature.geometry.type;
    
    switch(geomType) {
        case 'Polygon':
        case 'MultiPolygon':
            return {
                color: '#1e40af',
                weight: 2,
                fillColor: '#3b82f6',
                fillOpacity: 0.4
            };
        case 'LineString':
        case 'MultiLineString':
            return {
                color: '#ef4444',
                weight: 3,
                opacity: 0.8
            };
        case 'Point':
        case 'MultiPoint':
            return {
                color: '#000',
                weight: 1,
                fillColor: '#10b981',
                fillOpacity: 0.8,
                radius: 6
            };
        default:
            return {
                color: '#000',
                weight: 2,
                fillColor: '#f59e0b',
                fillOpacity: 0.4
            };
    }
}

// Ajouter un popup à une entité
function addPopupToFeature(feature, layer) {
    let popupContent = '<div class="popup-content"><table>';
    
    for (let key in feature.properties) {
        if (feature.properties.hasOwnProperty(key)) {
            popupContent += `<tr><th>${key}</th><td>${feature.properties[key]}</td></tr>`;
        }
    }
    
    popupContent += '</table></div>';
    layer.bindPopup(popupContent);
}

// Mettre à jour la liste des couches
function updateLayersList() {
    const layersList = document.getElementById('layersList');
    
    if (loadedLayers.length === 0) {
        layersList.innerHTML = '<p class="text-sm text-gray-500 text-center py-4">Aucune carte chargée</p>';
        return;
    }
    
    let html = '';
    
    loadedLayers.forEach((layerObj, index) => {
        const typeIcon = getLayerTypeIcon(layerObj.type);
        
        html += `
            <div class="layer-item flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <div class="flex items-center">
                    <span class="mr-3">${typeIcon}</span>
                    <div>
                        <div class="font-medium text-sm text-gray-800">${layerObj.name}</div>
                        <div class="text-xs text-gray-500">${getLayerTypeName(layerObj.type)}</div>
                    </div>
                </div>
                <div class="flex items-center space-x-2">
                    <button onclick="toggleLayerVisibility(${index})" class="text-gray-500 hover:text-gray-700">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
                        </svg>
                    </button>
                    <button onclick="removeLayer(${index})" class="text-red-500 hover:text-red-700">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                        </svg>
                    </button>
                </div>
            </div>
        `;
    });
    
    layersList.innerHTML = html;
}

// Obtenir l'icône pour le type de couche
function getLayerTypeIcon(type) {
    const icons = {
        'geotiff': '🗺️',
        'geojson': '📊',
        'shapefile': '🗂️',
        'image': '🖼️'
    };
    
    return icons[type] || '📄';
}

// Obtenir le nom du type de couche
function getLayerTypeName(type) {
    const names = {
        'geotiff': 'Carte raster',
        'geojson': 'Données vectorielles',
        'shapefile': 'Shapefile',
        'image': 'Image géoréférencée'
    };
    
    return names[type] || 'Couche';
}

// Basculer la visibilité d'une couche
function toggleLayerVisibility(index) {
    if (loadedLayers[index]) {
        const layer = loadedLayers[index].layer;
        
        if (map.hasLayer(layer)) {
            map.removeLayer(layer);
        } else {
            layer.addTo(map);
        }
        
        showNotification(`Visibilité de ${loadedLayers[index].name} modifiée`, 'info');
    }
}

// Supprimer une couche
function removeLayer(index) {
    if (loadedLayers[index]) {
        map.removeLayer(loadedLayers[index].layer);
        loadedLayers.splice(index, 1);
        updateLayersList();
        showNotification('Couche supprimée', 'success');
    }
}

// Basculer la couche de base
function toggleBaseLayer(layerType) {
    const layerKeys = {
        'satellite': 'Satellite',
        'topo': 'Topographique',
        'terrain': 'Relief',
        'osm': 'OpenStreetMap'
    };
    
    const layerName = layerKeys[layerType];
    
    if (window.baseLayers && window.baseLayers[layerName]) {
        // Désactiver toutes les couches de base
        Object.values(window.baseLayers).forEach(layer => {
            map.removeLayer(layer);
        });
        
        // Activer la couche sélectionnée
        window.baseLayers[layerName].addTo(map);
        activeBaseLayer = layerType;
        
        showNotification(`Couche de base: ${layerName}`, 'info');
    }
}

// Basculer le mode plein écran
function toggleFullscreen() {
    if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(err => {
            console.error(`Erreur lors de l'activation du plein écran: ${err.message}`);
        });
    } else {
        if (document.exitFullscreen) {
            document.exitFullscreen();
        }
    }
}

// Effacer toutes les cartes
function clearAllMaps() {
    if (loadedLayers.length === 0) {
        showNotification('Aucune carte à effacer', 'info');
        return;
    }
    
    if (confirm('Êtes-vous sûr de vouloir effacer toutes les cartes chargées ?')) {
        loadedLayers.forEach(layerObj => {
            map.removeLayer(layerObj.layer);
        });
        
        loadedLayers = [];
        updateLayersList();
        showNotification('Toutes les cartes ont été effacées', 'success');
    }
}

// Exporter l'atlas
function exportAtlas() {
    if (loadedLayers.length === 0) {
        showNotification('Aucune carte à exporter', 'warning');
        return;
    }
    
    // Ici, vous pouvez implémenter l'exportation vers différents formats
    // Par exemple: exporter les données GeoJSON, exporter une image de la carte, etc.
    
    showNotification('Fonctionnalité d\'exportation en développement', 'info');
}

// Sauvegarder l'atlas
function saveAtlas() {
    if (loadedLayers.length === 0) {
        showNotification('Aucune carte à sauvegarder', 'warning');
        return;
    }
    
    // Sauvegarder dans le localStorage
    const atlasData = {
        layers: loadedLayers.map(layer => ({
            name: layer.name,
            type: layer.type,
            // Note: Nous ne pouvons pas sauvegarder les fichiers eux-mêmes dans localStorage
            // Cette fonctionnalité nécessiterait un backend
        })),
        center: map.getCenter(),
        zoom: map.getZoom(),
        baseLayer: activeBaseLayer,
        timestamp: new Date().toISOString()
    };
    
    localStorage.setItem('touggourtAtlas', JSON.stringify(atlasData));
    showNotification('Atlas sauvegardé localement', 'success');
}

// Charger les cartes sauvegardées
function loadSavedMaps() {
    const savedData = localStorage.getItem('touggourtAtlas');
    
    if (savedData) {
        try {
            const atlasData = JSON.parse(savedData);
            
            // Restaurer la position de la carte
            if (atlasData.center && atlasData.zoom) {
                map.setView(atlasData.center, atlasData.zoom);
            }
            
            // Restaurer la couche de base
            if (atlasData.baseLayer) {
                toggleBaseLayer(atlasData.baseLayer);
            }
            
            showNotification('Atlas précédent chargé', 'info');
        } catch (error) {
            console.error('Erreur lors du chargement des données sauvegardées:', error);
        }
    }
}

// Imprimer l'atlas
function printAtlas() {
    showNotification('Fonctionnalité d\'impression en développement', 'info');
    
    // Pour une implémentation complète, vous pourriez:
    // 1. Capturer une image de la carte
    // 2. Générer un PDF avec les cartes
    // 3. Ouvrir une fenêtre d'impression
}

// Charger des cartes prédéfinies
function loadPredefinedMap(type) {
    // Cette fonction chargerait des cartes prédéfinies stockées sur le serveur
    // Pour l'instant, nous allons simuler avec des données GeoJSON simples
    
    let geojsonData;
    
    switch(type) {
        case 'communes':
            geojsonData = getPredefinedCommunes();
            break;
        case 'routes':
            geojsonData = getPredefinedRoutes();
            break;
        case 'hydrologie':
            geojsonData = getPredefinedHydrology();
            break;
        default:
            showNotification('Type de carte non reconnu', 'error');
            return;
    }
    
    const layer = L.geoJSON(geojsonData, {
        style: function(feature) {
            return getStyleForFeature(feature);
        },
        onEachFeature: function(feature, layer) {
            addPopupToFeature(feature, layer);
        }
    }).addTo(map);
    
    // Stocker la couche
    loadedLayers.push({
        name: `Carte ${type}`,
        type: 'geojson',
        layer: layer,
        geojson: geojsonData
    });
    
    // Ajuster la vue
    map.fitBounds(layer.getBounds());
    
    // Mettre à jour la liste des couches
    updateLayersList();
    
    showNotification(`Carte ${type} chargée`, 'success');
}

// Données GeoJSON prédéfinies pour les communes
function getPredefinedCommunes() {
    return {
        "type": "FeatureCollection",
        "features": [
            {
                "type": "Feature",
                "properties": {
                    "name": "Touggourt",
                    "population": 150000
                },
                "geometry": {
                    "type": "Polygon",
                    "coordinates": [[
                        [6.0, 33.2],
                        [6.2, 33.2],
                        [6.2, 33.0],
                        [6.0, 33.0],
                        [6.0, 33.2]
                    ]]
                }
            }
        ]
    };
}

// Données GeoJSON prédéfinies pour les routes
function getPredefinedRoutes() {
    return {
        "type": "FeatureCollection",
        "features": [
            {
                "type": "Feature",
                "properties": {
                    "name": "Route Nationale",
                    "type": "nationale"
                },
                "geometry": {
                    "type": "LineString",
                    "coordinates": [
                        [5.9, 33.1],
                        [6.1, 33.1],
                        [6.3, 33.3]
                    ]
                }
            }
        ]
    };
}

// Données GeoJSON prédéfinies pour l'hydrologie
function getPredefinedHydrology() {
    return {
        "type": "FeatureCollection",
        "features": [
            {
                "type": "Feature",
                "properties": {
                    "name": "Oued Righ",
                    "type": "oued"
                },
                "geometry": {
                    "type": "LineString",
                    "coordinates": [
                        [5.8, 33.15],
                        [6.0, 33.05],
                        [6.2, 32.95]
                    ]
                }
            }
        ]
    };
}

// Afficher une notification
function showNotification(message, type) {
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(notif => notif.remove());
    
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        if (notification.parentNode) {
            notification.parentNode.removeChild(notification);
        }
    }, 5000);
}

// Gestion des erreurs globales
window.addEventListener('error', function(e) {
    console.error('Erreur globale:', e.error);
    showNotification('Une erreur s\'est produite', 'error');
});