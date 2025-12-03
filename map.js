// Script pour la carte interactive de la wilaya de Touggourt

// Variables globales
let map;
let shapefileLayers = [];
let highlightedFeature = null;

// Initialisation de la carte
document.addEventListener('DOMContentLoaded', function() {
    initMap();
    initMobileMenu();
    initEventListeners();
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

    const baseLayers = { 
        "OpenStreetMap": osm, 
        "Satellite": satellite,
        "Topographique": topo
    };
    
    const overlays = {};
    const layerControl = L.control.layers(baseLayers, overlays).addTo(map);

    // Ajouter un contrôle d'échelle
    L.control.scale({imperial: false}).addTo(map);

    // Initialiser la légende
    initLegend();
    
    console.log('Carte initialisée avec succès');
}

// Initialisation du menu mobile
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

// Initialisation des écouteurs d'événements
function initEventListeners() {
    // Import de shapefile
    document.getElementById('importBtn').addEventListener('click', importShapefile);
    
    // Vider la carte
    document.getElementById('clearMapBtn').addEventListener('click', clearMap);
    
    // Exporter (fonctionnalité à implémenter)
    document.getElementById('exportBtn').addEventListener('click', exportData);
}

// Import de shapefile
function importShapefile() {
    const fileInput = document.getElementById('shapefileInput');
    const file = fileInput.files[0];
    
    if (!file) {
        showNotification('Veuillez sélectionner un fichier ZIP', 'warning');
        return;
    }
    
    if (!file.name.endsWith('.zip')) {
        showNotification('Veuillez importer un fichier .zip contenant le shapefile', 'error');
        return;
    }
    
    // Afficher un indicateur de chargement
    const importBtn = document.getElementById('importBtn');
    const originalText = importBtn.innerHTML;
    importBtn.innerHTML = '<span class="loading"></span> Chargement...';
    importBtn.disabled = true;
    
    const reader = new FileReader();
    reader.onload = function(e) {
        const buffer = e.target.result;
        
        shp(buffer).then(function(geojson) {
            const layerName = file.name.replace('.zip', '');
            addShapefileToMap(geojson, layerName);
            updateLayerInfo();
            
            showNotification(`Shapefile "${layerName}" chargé avec succès`, 'success');
            
            // Réinitialiser le bouton
            importBtn.innerHTML = originalText;
            importBtn.disabled = false;
            fileInput.value = '';
            
        }).catch(function(err) {
            console.error('Erreur lors du chargement du shapefile:', err);
            showNotification('Erreur lors du chargement du shapefile. Vérifiez le format du fichier.', 'error');
            
            // Réinitialiser le bouton
            importBtn.innerHTML = originalText;
            importBtn.disabled = false;
        });
    };
    reader.readAsArrayBuffer(file);
}

// Ajouter un shapefile à la carte
function addShapefileToMap(geojson, layerName) {
    const newLayer = L.geoJSON(geojson, {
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
            // Ajouter un popup avec les propriétés
            addPopupToFeature(feature, layer);
            
            // Gestion des événements de clic
            layer.on('click', function() {
                highlightFeature(layer);
            });
        }
    }).addTo(map);
    
    // Ajuster la vue de la carte pour inclure la nouvelle couche
    map.fitBounds(newLayer.getBounds());
    
    // Stocker la couche
    shapefileLayers.push({ 
        name: layerName, 
        layer: newLayer,
        geojson: geojson
    });
    
    // Ajouter à la légende
    addToLegend(geojson, layerName);
    
    // Ajouter au contrôle des couches
    const layerControl = L.control.layers(null, { [layerName]: newLayer }).addTo(map);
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

// Mettre en surbrillance une entité
function highlightFeature(layer) {
    // Réinitialiser le style de l'entité précédemment mise en surbrillance
    if (highlightedFeature) {
        const geomType = highlightedFeature.feature.geometry.type;
        highlightedFeature.setStyle(getStyleForFeature(highlightedFeature.feature));
    }
    
    // Appliquer un style de surbrillance
    layer.setStyle({
        color: '#fbbf24',
        weight: 4,
        fillColor: layer.feature.geometry.type === 'Polygon' ? '#fbbf24' : '#3388ff',
        fillOpacity: layer.feature.geometry.type === 'Polygon' ? 0.7 : 1
    });
    
    highlightedFeature = layer;
    layer.openPopup();
}

// Initialiser la légende
function initLegend() {
    const legendControl = L.control({ position: 'topright' });
    
    legendControl.onAdd = function(map) {
        const div = L.DomUtil.create('div', 'legend-container');
        div.innerHTML = '<strong>Légende</strong><br>';
        return div;
    };
    
    legendControl.addTo(map);
}

// Ajouter un élément à la légende
function addToLegend(geojson, layerName) {
    const legendDiv = document.querySelector('.legend-container');
    let addedTypes = new Set();
    
    geojson.features.forEach(f => addedTypes.add(f.geometry.type));
    
    addedTypes.forEach(type => {
        let color, symbolClass, symbolHtml;
        
        switch(type) {
            case 'Polygon':
            case 'MultiPolygon':
                color = '#3b82f6';
                symbolClass = 'legend-color';
                symbolHtml = `<div class="${symbolClass}" style="background-color:${color}"></div>`;
                break;
            case 'LineString':
            case 'MultiLineString':
                color = '#ef4444';
                symbolClass = 'legend-line';
                symbolHtml = `<div class="${symbolClass}" style="background-color:${color}"></div>`;
                break;
            case 'Point':
            case 'MultiPoint':
                color = '#10b981';
                symbolClass = 'legend-point';
                symbolHtml = `<div class="${symbolClass}" style="background-color:${color}"></div>`;
                break;
            default:
                color = '#f59e0b';
                symbolClass = 'legend-color';
                symbolHtml = `<div class="${symbolClass}" style="background-color:${color}"></div>`;
        }
        
        const item = document.createElement('div');
        item.className = 'legend-item';
        item.innerHTML = `${symbolHtml} ${type} (${layerName})`;
        legendDiv.appendChild(item);
    });
}

// Vider la légende
function clearLegend() {
    const legendDiv = document.querySelector('.legend-container');
    legendDiv.innerHTML = '<strong>Légende</strong><br>';
}

// Mettre à jour les informations des couches
function updateLayerInfo() {
    const layerInfoDiv = document.getElementById('layerInfo');
    
    if (shapefileLayers.length === 0) {
        layerInfoDiv.innerHTML = '<p class="text-center py-4">Aucune couche chargée pour le moment</p>';
        return;
    }
    
    let html = '';
    
    shapefileLayers.forEach((layerObj, index) => {
        const featureCount = layerObj.geojson.features.length;
        const geomTypes = new Set();
        
        layerObj.geojson.features.forEach(f => geomTypes.add(f.geometry.type));
        
        html += `
            <div class="layer-info-item">
                <div class="layer-name">${layerObj.name}</div>
                <div class="flex items-center gap-4">
                    <span class="text-sm text-gray-500">${featureCount} entités</span>
                    <div class="layer-actions">
                        <button class="layer-action-btn" onclick="zoomToLayer(${index})" title="Zoomer sur cette couche">
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
                            </svg>
                        </button>
                        <button class="layer-action-btn" onclick="removeLayer(${index})" title="Supprimer cette couche">
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                            </svg>
                        </button>
                    </div>
                </div>
            </div>
        `;
    });
    
    layerInfoDiv.innerHTML = html;
}

// Zoomer sur une couche spécifique
function zoomToLayer(index) {
    if (shapefileLayers[index]) {
        map.fitBounds(shapefileLayers[index].layer.getBounds());
    }
}

// Supprimer une couche spécifique
function removeLayer(index) {
    if (shapefileLayers[index]) {
        map.removeLayer(shapefileLayers[index].layer);
        shapefileLayers.splice(index, 1);
        updateLayerInfo();
        clearLegend();
        
        // Reconstruire la légende avec les couches restantes
        shapefileLayers.forEach(layerObj => {
            addToLegend(layerObj.geojson, layerObj.name);
        });
        
        showNotification('Couche supprimée avec succès', 'success');
    }
}

// Vider la carte
function clearMap() {
    shapefileLayers.forEach(obj => map.removeLayer(obj.layer));
    shapefileLayers = [];
    highlightedFeature = null;
    clearLegend();
    updateLayerInfo();
    map.setView([33.1053, 6.0650], 10);
    
    showNotification('Carte vidée avec succès', 'success');
}

// Exporter les données (fonctionnalité de base)
function exportData() {
    if (shapefileLayers.length === 0) {
        showNotification('Aucune donnée à exporter', 'warning');
        return;
    }
    
    // Ici, vous pouvez implémenter l'exportation vers différents formats
    // Pour l'instant, nous allons simplement afficher un message
    showNotification('Fonctionnalité d\'exportation à implémenter', 'info');
}

// Afficher une notification
function showNotification(message, type) {
    // Supprimer les notifications existantes
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(notif => notif.remove());
    
    // Créer la nouvelle notification
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    // Supprimer automatiquement après 5 secondes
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