// Système de gestion des images pour le portail géographique

class ImageManager {
    constructor() {
        this.images = {
            occupation: [],
            infrastructure: [],
            cartes: []
        };
        this.init();
    }
    
    init() {
        this.loadImagesFromStorage();
        this.initEventListeners();
        this.renderAllImages();
    }
    
    initEventListeners() {
        // Tab switching
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const tab = e.target.dataset.tab;
                this.switchTab(tab);
            });
        });
        
        // Image upload
        document.getElementById('uploadImagesBtn').addEventListener('click', () => {
            this.uploadImages();
        });
        
        // Image upload via drag and drop
        this.initDragAndDrop();
    }
    
    switchTab(tabName) {
        // Update active tab button
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.tab === tabName) {
                btn.classList.add('active');
            }
        });
        
        // Show active tab content
        document.querySelectorAll('.tab-pane').forEach(pane => {
            pane.classList.add('hidden');
            pane.classList.remove('active');
        });
        
        const activePane = document.getElementById(`${tabName}-content`);
        if (activePane) {
            activePane.classList.remove('hidden');
            activePane.classList.add('active');
        }
    }
    
    initDragAndDrop() {
        const uploadArea = document.getElementById('imageUpload').parentElement;
        
        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadArea.classList.add('border-blue-500', 'bg-blue-50');
        });
        
        uploadArea.addEventListener('dragleave', () => {
            uploadArea.classList.remove('border-blue-500', 'bg-blue-50');
        });
        
        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadArea.classList.remove('border-blue-500', 'bg-blue-50');
            
            const files = e.dataTransfer.files;
            this.processFiles(files);
        });
    }
    
    uploadImages() {
        const fileInput = document.getElementById('imageUpload');
        const category = document.getElementById('imageCategory').value;
        
        if (!fileInput.files.length) {
            this.showNotification('Veuillez sélectionner des images', 'warning');
            return;
        }
        
        this.processFiles(fileInput.files, category);
        fileInput.value = ''; // Clear input
    }
    
    processFiles(files, category = null) {
        const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/bmp'];
        let processedCount = 0;
        
        Array.from(files).forEach(file => {
            if (!validTypes.includes(file.type)) {
                this.showNotification(`Le fichier ${file.name} n'est pas une image valide`, 'error');
                return;
            }
            
            const reader = new FileReader();
            reader.onload = (e) => {
                const imageData = {
                    id: Date.now() + Math.random(),
                    name: file.name,
                    type: file.type,
                    size: file.size,
                    data: e.target.result,
                    category: category || this.detectCategory(file.name),
                    uploadDate: new Date().toISOString(),
                    description: ''
                };
                
                this.addImage(imageData);
                processedCount++;
                
                if (processedCount === files.length) {
                    this.showNotification(`${processedCount} image(s) téléchargée(s) avec succès`, 'success');
                    this.saveImagesToStorage();
                }
            };
            
            reader.readAsDataURL(file);
        });
    }
    
    detectCategory(filename) {
        const lowerName = filename.toLowerCase();
        
        if (lowerName.includes('occupation') || 
            lowerName.includes('sol') || 
            lowerName.includes('terrain') ||
            lowerName.includes('landuse') ||
            lowerName.includes('cover')) {
            return 'occupation';
        }
        
        if (lowerName.includes('infrastructure') || 
            lowerName.includes('public') || 
            lowerName.includes('route') ||
            lowerName.includes('batiment') ||
            lowerName.includes('building') ||
            lowerName.includes('road')) {
            return 'infrastructure';
        }
        
        return 'cartes';
    }
    
    addImage(imageData) {
        this.images[imageData.category].push(imageData);
        this.renderCategoryImages(imageData.category);
    }
    
    renderAllImages() {
        Object.keys(this.images).forEach(category => {
            this.renderCategoryImages(category);
        });
    }
    
    renderCategoryImages(category) {
        const containerId = `${category}-images`;
        const container = document.getElementById(containerId);
        
        if (!container) return;
        
        const categoryImages = this.images[category];
        
        if (categoryImages.length === 0) {
            container.innerHTML = `
                <div class="col-span-full text-center py-12">
                    <div class="text-gray-400 mb-4">
                        <svg class="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                        </svg>
                    </div>
                    <h3 class="text-lg font-semibold text-gray-600 mb-2">Aucune image disponible</h3>
                    <p class="text-gray-500">Téléchargez des images pour les voir ici</p>
                </div>
            `;
            return;
        }
        
        let html = '';
        
        categoryImages.forEach((image, index) => {
            html += this.createImageCard(image, index, category);
        });
        
        container.innerHTML = html;
        
        // Add event listeners to image cards
        this.addImageCardListeners();
    }
    
    createImageCard(image, index, category) {
        return `
            <div class="image-card bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300" data-id="${image.id}" data-category="${category}" data-index="${index}">
                <div class="relative">
                    <img src="${image.data}" alt="${image.name}" class="w-full h-48 object-cover image-preview cursor-pointer">
                    <div class="absolute top-2 right-2 flex space-x-1">
                        <button class="edit-btn bg-blue-500 text-white p-1 rounded-full hover:bg-blue-600 transition-colors">
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                            </svg>
                        </button>
                        <button class="delete-btn bg-red-500 text-white p-1 rounded-full hover:bg-red-600 transition-colors">
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                            </svg>
                        </button>
                    </div>
                </div>
                <div class="p-4">
                    <h4 class="font-semibold text-gray-800 truncate">${image.name}</h4>
                    <p class="text-sm text-gray-600 mt-1">${this.formatFileSize(image.size)}</p>
                    <p class="text-xs text-gray-500 mt-1">${new Date(image.uploadDate).toLocaleDateString()}</p>
                    ${image.description ? `<p class="text-sm text-gray-700 mt-2">${image.description}</p>` : ''}
                </div>
            </div>
        `;
    }
    
    addImageCardListeners() {
        // Preview images on click
        document.querySelectorAll('.image-preview').forEach(img => {
            img.addEventListener('click', (e) => {
                const card = e.target.closest('.image-card');
                const id = card.dataset.id;
                const category = card.dataset.category;
                const index = parseInt(card.dataset.index);
                
                this.showImagePreview(id, category, index);
            });
        });
        
        // Edit buttons
        document.querySelectorAll('.edit-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const card = e.target.closest('.image-card');
                const id = card.dataset.id;
                const category = card.dataset.category;
                
                this.editImage(id, category);
            });
        });
        
        // Delete buttons
        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const card = e.target.closest('.image-card');
                const id = card.dataset.id;
                const category = card.dataset.category;
                
                this.deleteImage(id, category);
            });
        });
    }
    
    showImagePreview(id, category, index) {
        const image = this.images[category][index];
        
        if (!image) return;
        
        const modal = this.createImageModal(image);
        document.body.appendChild(modal);
        
        // Close modal on click outside or escape key
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                document.body.removeChild(modal);
            }
        });
        
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                document.body.removeChild(modal);
            }
        });
    }
    
    createImageModal(image) {
        const modal = document.createElement('div');
        modal.className = 'fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4';
        modal.innerHTML = `
            <div class="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-hidden">
                <div class="flex justify-between items-center p-4 border-b">
                    <h3 class="text-lg font-semibold text-gray-800">${image.name}</h3>
                    <button class="close-modal text-gray-500 hover:text-gray-700">
                        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                        </svg>
                    </button>
                </div>
                <div class="p-4 overflow-auto max-h-[70vh]">
                    <img src="${image.data}" alt="${image.name}" class="w-full h-auto max-h-[60vh] object-contain">
                    <div class="mt-4">
                        <h4 class="font-medium text-gray-700 mb-2">Informations:</h4>
                        <div class="grid grid-cols-2 gap-4 text-sm">
                            <div><span class="font-medium">Nom:</span> ${image.name}</div>
                            <div><span class="font-medium">Type:</span> ${image.type}</div>
                            <div><span class="font-medium">Taille:</span> ${this.formatFileSize(image.size)}</div>
                            <div><span class="font-medium">Catégorie:</span> ${this.getCategoryName(image.category)}</div>
                            <div><span class="font-medium">Date:</span> ${new Date(image.uploadDate).toLocaleString()}</div>
                        </div>
                        ${image.description ? `
                            <div class="mt-3">
                                <h4 class="font-medium text-gray-700 mb-2">Description:</h4>
                                <p class="text-gray-600">${image.description}</p>
                            </div>
                        ` : ''}
                    </div>
                </div>
                <div class="p-4 border-t flex justify-end space-x-3">
                    <button class="download-image-btn px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
                        Télécharger
                    </button>
                    <button class="close-modal-btn px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400">
                        Fermer
                    </button>
                </div>
            </div>
        `;
        
        // Add event listeners for modal buttons
        modal.querySelector('.close-modal').addEventListener('click', () => {
            document.body.removeChild(modal);
        });
        
        modal.querySelector('.close-modal-btn').addEventListener('click', () => {
            document.body.removeChild(modal);
        });
        
        modal.querySelector('.download-image-btn').addEventListener('click', () => {
            this.downloadImage(image);
        });
        
        return modal;
    }
    
    editImage(id, category) {
        const index = this.images[category].findIndex(img => img.id === id);
        if (index === -1) return;
        
        const image = this.images[category][index];
        
        const modal = document.createElement('div');
        modal.className = 'fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4';
        modal.innerHTML = `
            <div class="bg-white rounded-lg max-w-md w-full">
                <div class="p-6">
                    <h3 class="text-lg font-semibold text-gray-800 mb-4">Modifier l'image</h3>
                    <div class="space-y-4">
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-1">Nom</label>
                            <input type="text" id="edit-image-name" value="${image.name}" class="w-full border border-gray-300 p-2 rounded">
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-1">Description</label>
                            <textarea id="edit-image-description" rows="3" class="w-full border border-gray-300 p-2 rounded">${image.description || ''}</textarea>
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-1">Catégorie</label>
                            <select id="edit-image-category" class="w-full border border-gray-300 p-2 rounded">
                                <option value="occupation" ${image.category === 'occupation' ? 'selected' : ''}>Occupation du Sol</option>
                                <option value="infrastructure" ${image.category === 'infrastructure' ? 'selected' : ''}>Infrastructure Publique</option>
                                <option value="cartes" ${image.category === 'cartes' ? 'selected' : ''}>Cartes Diverses</option>
                            </select>
                        </div>
                    </div>
                    <div class="mt-6 flex justify-end space-x-3">
                        <button class="cancel-edit px-4 py-2 border border-gray-300 text-gray-700 rounded hover:bg-gray-50">
                            Annuler
                        </button>
                        <button class="save-edit px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
                            Sauvegarder
                        </button>
                    </div>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        modal.querySelector('.cancel-edit').addEventListener('click', () => {
            document.body.removeChild(modal);
        });
        
        modal.querySelector('.save-edit').addEventListener('click', () => {
            const newName = document.getElementById('edit-image-name').value;
            const newDescription = document.getElementById('edit-image-description').value;
            const newCategory = document.getElementById('edit-image-category').value;
            
            // Update image
            image.name = newName;
            image.description = newDescription;
            
            // If category changed, move image
            if (newCategory !== category) {
                this.images[category].splice(index, 1);
                image.category = newCategory;
                this.images[newCategory].push(image);
                this.renderCategoryImages(category);
            }
            
            this.renderCategoryImages(newCategory);
            this.saveImagesToStorage();
            this.showNotification('Image modifiée avec succès', 'success');
            
            document.body.removeChild(modal);
        });
        
        // Close on click outside
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                document.body.removeChild(modal);
            }
        });
    }
    
    deleteImage(id, category) {
        if (!confirm('Êtes-vous sûr de vouloir supprimer cette image ?')) {
            return;
        }
        
        const index = this.images[category].findIndex(img => img.id === id);
        if (index === -1) return;
        
        this.images[category].splice(index, 1);
        this.renderCategoryImages(category);
        this.saveImagesToStorage();
        this.showNotification('Image supprimée avec succès', 'success');
    }
    
    downloadImage(image) {
        const link = document.createElement('a');
        link.href = image.data;
        link.download = image.name;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
    
    getCategoryName(category) {
        const names = {
            'occupation': 'Occupation du Sol',
            'infrastructure': 'Infrastructure Publique',
            'cartes': 'Cartes Diverses'
        };
        return names[category] || category;
    }
    
    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
    
    saveImagesToStorage() {
        try {
            localStorage.setItem('geoportal_images', JSON.stringify(this.images));
        } catch (e) {
            console.error('Erreur lors de la sauvegarde des images:', e);
            this.showNotification('Erreur lors de la sauvegarde des images', 'error');
        }
    }
    
    loadImagesFromStorage() {
        try {
            const saved = localStorage.getItem('geoportal_images');
            if (saved) {
                this.images = JSON.parse(saved);
            }
        } catch (e) {
            console.error('Erreur lors du chargement des images:', e);
            this.images = {
                occupation: [],
                infrastructure: [],
                cartes: []
            };
        }
    }
    
    showNotification(message, type) {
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
}

// Initialize image manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.imageManager = new ImageManager();
});