class CS2GrenadesServerApp {
    constructor() {
        this.currentScreen = 'main-screen';
        this.currentMap = null;
        this.currentSide = 'T';
        this.currentFilter = 'all';
        this.isLoggedIn = false;
        this.editingGrenadeId = null;
        
        // Server-side data simulation
        this.apiBase = '/api';
        this.data = {
            maps: [],
            grenades: []
        };
        
        // Server status
        this.serverStatus = {
            online: true,
            lastSync: null
        };
        
        // Bind methods to ensure proper context
        this.showScreen = this.showScreen.bind(this);
        this.showMap = this.showMap.bind(this);
        this.showGrenadeDetail = this.showGrenadeDetail.bind(this);
        this.adminLogin = this.adminLogin.bind(this);
        this.switchAdminTab = this.switchAdminTab.bind(this);
        this.handleGrenadeSubmit = this.handleGrenadeSubmit.bind(this);
        
        this.init();
    }

    async init() {
        this.showLoadingScreen();
        
        try {
            // Simulate server connection and data loading
            await this.connectToServer();
            await this.loadServerData();
            
            // Hide loading screen and show main
            this.hideLoadingScreen();
            this.showScreen('main-screen');
            
            // Initialize UI after a short delay to ensure DOM is ready
            setTimeout(() => {
                this.initializeEventListeners();
                this.updateStats();
                this.renderMaps();
                this.showToast('Подключение к серверу установлено');
            }, 100);
            
        } catch (error) {
            console.error('Initialization error:', error);
            this.hideLoadingScreen();
            this.showScreen('main-screen');
            this.showToast('Ошибка подключения к серверу', 'error');
            
            setTimeout(() => {
                this.initializeEventListeners();
                this.updateStats();
                this.renderMaps();
            }, 100);
        }

        // Initialize Telegram Web App
        if (window.Telegram && window.Telegram.WebApp) {
            window.Telegram.WebApp.ready();
            window.Telegram.WebApp.expand();
            window.Telegram.WebApp.BackButton.onClick(() => this.handleBackButton());
        }
    }

    async connectToServer() {
        await this.delay(1000);
        
        const serverData = localStorage.getItem('cs2-server-data');
        if (!serverData) {
            await this.initializeServerData();
        }
        
        this.serverStatus.online = true;
        this.serverStatus.lastSync = new Date();
        this.updateOnlineStatus();
    }

    async initializeServerData() {
        const defaultMaps = [
            { id: "dust2", name: "Dust2", logo: "/uploads/logos/dust2.png" },
            { id: "mirage", name: "Mirage", logo: "/uploads/logos/mirage.png" }
        ];

        const defaultGrenades = [
            {
                id: 1,
                mapId: "dust2", 
                side: "T",
                name: "Xbox Smoke из спавна T",
                type: "smoke",
                difficulty: "Easy",
                jumpThrow: true,
                description: "Стандартный смоук на Xbox",
                instructions: "1. Встаньте у спавна T\n2. Прицельтесь в Xbox\n3. Джамп-бросок",
                coordinates: { x: 45.2, y: 38.7 },
                screenshots: {
                    position: "/uploads/images/grenade_1_position.jpg",
                    aiming: "/uploads/images/grenade_1_aiming.jpg", 
                    result: "/uploads/images/grenade_1_result.jpg"
                },
                video: "/uploads/videos/grenade_1_demo.mp4",
                createdAt: "2025-08-12T15:00:00Z"
            }
        ];

        const serverData = {
            maps: defaultMaps,
            grenades: defaultGrenades,
            lastUpdated: new Date().toISOString()
        };

        localStorage.setItem('cs2-server-data', JSON.stringify(serverData));
    }

    async loadServerData() {
        await this.delay(500);
        
        const serverData = JSON.parse(localStorage.getItem('cs2-server-data') || '{}');
        
        this.data = {
            maps: serverData.maps || [],
            grenades: serverData.grenades || []
        };
        
        console.log('Loaded server data:', this.data);
    }

    async saveToServer(data) {
        this.showLoading('Сохранение на сервер...');
        
        try {
            await this.delay(800);
            
            const currentData = JSON.parse(localStorage.getItem('cs2-server-data') || '{}');
            const updatedData = {
                ...currentData,
                ...data,
                lastUpdated: new Date().toISOString()
            };
            
            localStorage.setItem('cs2-server-data', JSON.stringify(updatedData));
            
            if (data.maps) this.data.maps = data.maps;
            if (data.grenades) this.data.grenades = data.grenades;
            
            this.updateStats();
            this.hideLoading();
            
            return { success: true };
        } catch (error) {
            this.hideLoading();
            throw error;
        }
    }

    initializeEventListeners() {
        console.log('Initializing event listeners...');
        
        // Wait for DOM to be ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                this.setupAllListeners();
            });
        } else {
            this.setupAllListeners();
        }
    }

    setupAllListeners() {
        console.log('Setting up all listeners...');
        
        // Navigation buttons
        this.setupNavigationButtons();
        
        // Admin functionality  
        this.setupAdminButtons();
        
        // Filter and search
        this.setupFilterButtons();
        
        // Modal events
        this.setupModalButtons();
        
        // Refresh buttons
        this.setupRefreshButtons();

        console.log('All listeners set up');
    }

    setupNavigationButtons() {
        console.log('Setting up navigation buttons...');
        
        // Back buttons
        const backFromMap = document.getElementById('back-from-map');
        if (backFromMap) {
            backFromMap.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('Back from map clicked');
                this.showScreen('main-screen');
            });
        }

        const backFromDetail = document.getElementById('back-from-detail');
        if (backFromDetail) {
            backFromDetail.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('Back from detail clicked');
                this.showScreen('map-screen');
            });
        }

        const backFromAdmin = document.getElementById('back-from-admin');
        if (backFromAdmin) {
            backFromAdmin.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('Back from admin clicked');
                this.showScreen('main-screen');
            });
        }

        // Admin button
        const adminBtn = document.getElementById('admin-btn');
        if (adminBtn) {
            console.log('Setting up admin button');
            adminBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('Admin button clicked');
                this.showScreen('admin-screen');
            });
        } else {
            console.error('Admin button not found!');
        }
    }

    setupAdminButtons() {
        // Login button
        const loginBtn = document.getElementById('login-btn');
        if (loginBtn) {
            loginBtn.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('Login button clicked');
                this.adminLogin();
            });
        }

        // Password enter key
        const adminPassword = document.getElementById('admin-password');
        if (adminPassword) {
            adminPassword.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    this.adminLogin();
                }
            });
        }

        // Admin tabs
        document.querySelectorAll('.admin-tab').forEach(tab => {
            tab.addEventListener('click', (e) => {
                e.preventDefault();
                const tabName = tab.dataset.tab;
                console.log('Admin tab clicked:', tabName);
                this.switchAdminTab(tabName);
            });
        });

        // Admin form
        const adminForm = document.getElementById('add-grenade-form');
        if (adminForm) {
            adminForm.addEventListener('submit', this.handleGrenadeSubmit);
        }

        // File inputs
        document.querySelectorAll('input[type="file"][data-preview]').forEach(input => {
            input.addEventListener('change', (e) => {
                this.handleFilePreview(e.target);
            });
        });
    }

    setupFilterButtons() {
        // Side buttons
        document.querySelectorAll('.side-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                document.querySelectorAll('.side-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.currentSide = btn.dataset.side;
                this.loadGrenades();
                this.updateMapPoints();
            });
        });

        // Filter buttons  
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.currentFilter = btn.dataset.type;
                this.loadGrenades();
            });
        });

        // Search input
        const searchInput = document.getElementById('search-input');
        if (searchInput) {
            searchInput.addEventListener('input', () => this.loadGrenades());
        }

        // Manage search
        const manageSearch = document.getElementById('manage-search');
        if (manageSearch) {
            manageSearch.addEventListener('input', () => this.loadManageTable());
        }
    }

    setupModalButtons() {
        const confirmCancel = document.getElementById('confirm-cancel');
        if (confirmCancel) {
            confirmCancel.addEventListener('click', (e) => {
                e.preventDefault();
                this.hideModal('confirm-modal');
            });
        }

        const confirmOk = document.getElementById('confirm-ok');
        if (confirmOk) {
            confirmOk.addEventListener('click', (e) => {
                e.preventDefault();
                this.confirmAction();
            });
        }

        const closeScreenshot = document.getElementById('close-screenshot');
        if (closeScreenshot) {
            closeScreenshot.addEventListener('click', (e) => {
                e.preventDefault();
                this.hideModal('screenshot-modal');
            });
        }

        // Close modals on background click
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                this.hideModal(e.target.id);
            }
        });
    }

    setupRefreshButtons() {
        const refreshBtn = document.getElementById('refresh-btn');
        if (refreshBtn) {
            refreshBtn.addEventListener('click', async (e) => {
                e.preventDefault();
                await this.refreshData();
            });
        }

        const reloadGrenades = document.getElementById('reload-grenades');
        if (reloadGrenades) {
            reloadGrenades.addEventListener('click', async (e) => {
                e.preventDefault();
                await this.loadGrenades();
                this.showToast('Гранаты обновлены');
            });
        }

        const refreshManage = document.getElementById('refresh-manage');
        if (refreshManage) {
            refreshManage.addEventListener('click', async (e) => {
                e.preventDefault();
                await this.loadManageTable();
                this.showToast('Список обновлен');
            });
        }
    }

    // Screen Management
    showScreen(screenId) {
        console.log('Showing screen:', screenId);
        
        // Hide all screens
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
            screen.style.display = 'none';
        });
        
        // Show target screen
        const targetScreen = document.getElementById(screenId);
        if (targetScreen) {
            targetScreen.classList.add('active');
            targetScreen.style.display = 'block';
            this.currentScreen = screenId;
            console.log(`Screen ${screenId} is now active`);
        } else {
            console.error(`Screen ${screenId} not found`);
        }

        // Screen-specific initialization
        if (screenId === 'admin-screen') {
            this.initializeAdminScreen();
        } else if (screenId === 'map-screen') {
            this.updateMapPreview();
            this.loadGrenades();
        }

        // Handle Telegram Back Button
        if (window.Telegram && window.Telegram.WebApp) {
            if (screenId === 'main-screen') {
                window.Telegram.WebApp.BackButton.hide();
            } else {
                window.Telegram.WebApp.BackButton.show();
            }
        }
    }

    initializeAdminScreen() {
        if (this.isLoggedIn) {
            document.getElementById('admin-login').classList.add('hidden');
            document.getElementById('admin-panel').classList.remove('hidden');
            this.loadMapSelectOptions();
            this.updateAdminStats();
        } else {
            document.getElementById('admin-login').classList.remove('hidden');
            document.getElementById('admin-panel').classList.add('hidden');
        }
    }

    // Data Management
    async refreshData() {
        this.showLoading('Обновление данных...');
        
        try {
            await this.loadServerData();
            this.renderMaps();
            this.updateStats();
            
            if (this.currentMap) {
                this.loadGrenades();
            }
            
            this.hideLoading();
            this.showToast('Данные обновлены');
        } catch (error) {
            this.hideLoading();
            this.showToast('Ошибка обновления данных', 'error');
        }
    }

    updateStats() {
        const totalMapsEl = document.getElementById('total-maps');
        const totalGrenadesEl = document.getElementById('total-grenades');
        
        if (totalMapsEl) totalMapsEl.textContent = this.data.maps.length;
        if (totalGrenadesEl) totalGrenadesEl.textContent = this.data.grenades.length;
    }

    updateOnlineStatus() {
        const onlineStatus = document.getElementById('online-status');
        if (onlineStatus) {
            onlineStatus.textContent = this.serverStatus.online ? '●' : '○';
            onlineStatus.style.color = this.serverStatus.online ? 
                'var(--color-success)' : 'var(--color-error)';
        }
    }

    // Map Rendering
    async renderMaps() {
        const mapsGrid = document.getElementById('maps-grid');
        if (!mapsGrid) return;

        const mapCards = this.data.maps.map(map => {
            const grenadeCount = this.data.grenades.filter(g => g.mapId === map.id).length;
            
            return `
                <div class="map-card" data-map="${map.id}">
                    <div class="map-logo ${map.id}">
                        ${this.getMapIcon(map.id)}
                    </div>
                    <div class="map-name">${map.name}</div>
                    <div class="map-grenade-count">${grenadeCount} гранат</div>
                </div>
            `;
        }).join('');

        mapsGrid.innerHTML = mapCards;
        
        // Add click listeners after rendering
        setTimeout(() => {
            const cards = mapsGrid.querySelectorAll('.map-card');
            console.log('Setting up map card listeners for', cards.length, 'cards');
            
            cards.forEach(card => {
                const mapId = card.dataset.map;
                console.log('Setting up listener for map:', mapId);
                
                card.style.cursor = 'pointer';
                card.addEventListener('click', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    console.log('Map card clicked:', mapId);
                    this.showMap(mapId);
                });
            });
        }, 50);
    }

    getMapIcon(mapId) {
        const icons = {
            dust2: '🏜️',
            mirage: '🏙️',
            inferno: '🌋',
            nuke: '☢️',
            vertigo: '🏢',
            overpass: '🌉',
            ancient: '🏛️',
            anubis: '🐕'
        };
        return icons[mapId] || '🗺️';
    }

    // Map Display
    showMap(mapId) {
        console.log('Showing map:', mapId);
        
        this.currentMap = mapId;
        const map = this.data.maps.find(m => m.id === mapId);
        
        const mapTitle = document.getElementById('map-title');
        if (mapTitle && map) {
            mapTitle.textContent = map.name;
        }
        
        this.showScreen('map-screen');
    }

    updateMapPreview() {
        if (!this.currentMap) return;

        const mapImage = document.getElementById('map-preview-image');
        if (mapImage) {
            mapImage.className = `map-preview-image map-logo ${this.currentMap}`;
            mapImage.innerHTML = `<div style="display: flex; align-items: center; justify-content: center; height: 100%; font-size: 64px;">${this.getMapIcon(this.currentMap)}</div>`;
        }

        this.updateMapPoints();
    }

    updateMapPoints() {
        const pointsOverlay = document.getElementById('map-points-overlay');
        if (!pointsOverlay || !this.currentMap) return;

        pointsOverlay.innerHTML = '';

        const grenades = this.data.grenades.filter(g => 
            g.mapId === this.currentMap && g.side === this.currentSide
        );

        grenades.forEach(grenade => {
            if (grenade.coordinates) {
                const point = document.createElement('div');
                point.className = `map-point ${grenade.type}`;
                point.style.left = `${grenade.coordinates.x}%`;
                point.style.top = `${grenade.coordinates.y}%`;
                point.title = grenade.name;
                point.style.cursor = 'pointer';
                point.addEventListener('click', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    console.log('Map point clicked for grenade:', grenade.id);
                    this.showGrenadeDetail(grenade.id);
                });
                pointsOverlay.appendChild(point);
            }
        });
    }

    // Grenade Management
    async loadGrenades() {
        if (!this.currentMap) return;

        const container = document.getElementById('grenades-container');
        if (!container) return;

        const searchInput = document.getElementById('search-input');
        const searchTerm = searchInput ? searchInput.value.toLowerCase() : '';
        
        let grenades = this.data.grenades.filter(g => 
            g.mapId === this.currentMap && g.side === this.currentSide
        );

        if (this.currentFilter !== 'all') {
            grenades = grenades.filter(g => g.type === this.currentFilter);
        }

        if (searchTerm) {
            grenades = grenades.filter(g => 
                g.name.toLowerCase().includes(searchTerm) ||
                g.description.toLowerCase().includes(searchTerm)
            );
        }

        if (grenades.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <h3>Нет гранат</h3>
                    <p>Для этой карты и стороны пока нет гранат${this.currentFilter !== 'all' ? ' выбранного типа' : ''}.</p>
                </div>
            `;
            return;
        }

        container.innerHTML = grenades.map(grenade => `
            <div class="grenade-card" data-id="${grenade.id}" style="cursor: pointer;">
                <div class="grenade-header">
                    <h3 class="grenade-title">${grenade.name}</h3>
                    <div class="grenade-type">${this.getTypeIcon(grenade.type)}</div>
                </div>
                <div class="grenade-meta">
                    <span class="difficulty-badge difficulty-${grenade.difficulty.toLowerCase()}">${grenade.difficulty}</span>
                    ${grenade.jumpThrow ? '<span class="jump-throw-indicator">Jump Throw</span>' : ''}
                </div>
                <div class="grenade-description">${grenade.description}</div>
            </div>
        `).join('');

        // Add click listeners for grenade cards
        setTimeout(() => {
            container.querySelectorAll('.grenade-card').forEach(card => {
                const grenadeId = parseInt(card.dataset.id);
                card.addEventListener('click', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    console.log('Grenade card clicked:', grenadeId);
                    this.showGrenadeDetail(grenadeId);
                });
            });
        }, 50);
    }

    getTypeIcon(type) {
        const icons = {
            smoke: '💨',
            flash: '💡',
            he: '💥',
            molotov: '🔥'
        };
        return icons[type] || '💭';
    }

    showGrenadeDetail(grenadeId) {
        console.log('Showing grenade detail:', grenadeId);
        
        const grenade = this.data.grenades.find(g => g.id === grenadeId);
        if (!grenade) {
            console.error('Grenade not found:', grenadeId);
            return;
        }

        const content = document.getElementById('grenade-detail-content');
        if (!content) return;

        content.innerHTML = `
            <div class="detail-meta">
                <div class="meta-item">
                    <span class="label">Тип</span>
                    <span class="value">${this.getTypeIcon(grenade.type)} ${this.getTypeName(grenade.type)}</span>
                </div>
                <div class="meta-item">
                    <span class="label">Сложность</span>
                    <span class="value">${grenade.difficulty}</span>
                </div>
                <div class="meta-item">
                    <span class="label">Jump Throw</span>
                    <span class="value">${grenade.jumpThrow ? 'Да' : 'Нет'}</span>
                </div>
            </div>

            <div class="detail-section video-section">
                <h3>📹 Видео демонстрация</h3>
                ${grenade.video ? `
                    <div class="video-container">
                        <div class="video-placeholder">
                            🎬 Видео: ${grenade.video}
                            <br><small>В реальном приложении здесь будет видеоплеер</small>
                        </div>
                    </div>
                ` : `
                    <div class="video-placeholder">
                        Видео не загружено
                    </div>
                `}
            </div>

            <div class="detail-section screenshots-section">
                <h3>📸 Скриншоты</h3>
                <div class="screenshots-grid">
                    ${['position', 'aiming', 'result'].map(type => `
                        <div class="screenshot-card" data-type="${type}">
                            <div class="screenshot-image">
                                ${grenade.screenshots && grenade.screenshots[type] ? 
                                    `🖼️ ${this.getScreenshotTitle(type)}
                                     <br><small>${grenade.screenshots[type]}</small>` : 
                                    `Скриншот ${this.getScreenshotTitle(type)} не загружен`}
                            </div>
                            <div class="screenshot-title">${this.getScreenshotTitle(type)}</div>
                        </div>
                    `).join('')}
                </div>
            </div>

            <div class="detail-section">
                <h3>📝 Описание</h3>
                <p>${grenade.description}</p>
            </div>

            <div class="detail-section">
                <h3>📋 Инструкции</h3>
                <p>${grenade.instructions.replace(/\n/g, '<br>')}</p>
            </div>
        `;

        this.showScreen('grenade-detail-screen');
    }

    getTypeName(type) {
        const names = {
            smoke: 'Дымовая граната',
            flash: 'Светошумовая граната',
            he: 'Осколочная граната',
            molotov: 'Молотов/Коктейль'
        };
        return names[type] || type;
    }

    getScreenshotTitle(type) {
        const titles = {
            position: 'Позиция',
            aiming: 'Прицеливание',
            result: 'Результат'
        };
        return titles[type] || type;
    }

    // Admin Functionality
    adminLogin() {
        console.log('Admin login attempt');
        
        const passwordInput = document.getElementById('admin-password');
        const password = passwordInput?.value;
        
        console.log('Password entered:', password);
        
        if (password === 'admin123') {
            this.isLoggedIn = true;
            this.initializeAdminScreen();
            this.showToast('Вход в админ панель выполнен');
        } else {
            this.showToast('Неверный пароль', 'error');
        }
    }

    switchAdminTab(tabName) {
        console.log('Switching to admin tab:', tabName);
        
        // Update tab appearance
        document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.admin-tab-content').forEach(c => c.classList.remove('active'));
        
        const tab = document.querySelector(`[data-tab="${tabName}"]`);
        const content = document.getElementById(`${tabName}-tab`);
        
        if (tab) tab.classList.add('active');
        if (content) content.classList.add('active');

        // Tab-specific initialization
        switch (tabName) {
            case 'add':
                this.loadMapSelectOptions();
                break;
            case 'manage':
                this.loadManageTable();
                break;
            case 'stats':
                this.updateAdminStats();
                break;
        }
    }

    loadMapSelectOptions() {
        const select = document.getElementById('grenade-map-select');
        if (select) {
            select.innerHTML = '<option value="">Выберите карту</option>' +
                this.data.maps.map(map => 
                    `<option value="${map.id}">${map.name}</option>`
                ).join('');
        }
    }

    async handleGrenadeSubmit(e) {
        e.preventDefault();
        console.log('Grenade form submitted');
        
        if (!this.isLoggedIn) {
            this.showToast('Необходима авторизация', 'error');
            return;
        }

        const formData = new FormData(e.target);
        
        const grenade = {
            id: this.editingGrenadeId || Date.now(),
            name: formData.get('name'),
            mapId: formData.get('mapId'),
            side: formData.get('side'),
            type: formData.get('type'),
            difficulty: formData.get('difficulty'),
            jumpThrow: formData.has('jumpThrow'),
            description: formData.get('description'),
            instructions: formData.get('instructions'),
            coordinates: {
                x: parseFloat(formData.get('x')) || 0,
                y: parseFloat(formData.get('y')) || 0
            },
            screenshots: {
                position: this.simulateFileUpload(formData.get('positionImage')),
                aiming: this.simulateFileUpload(formData.get('aimingImage')),
                result: this.simulateFileUpload(formData.get('resultImage'))
            },
            video: this.simulateFileUpload(formData.get('video'), 'video'),
            createdAt: this.editingGrenadeId ? 
                this.data.grenades.find(g => g.id === this.editingGrenadeId)?.createdAt : 
                new Date().toISOString()
        };

        // Validation
        if (!grenade.name || !grenade.mapId || !grenade.side || !grenade.type || 
            !grenade.difficulty || !grenade.description || !grenade.instructions) {
            this.showToast('Заполните все обязательные поля', 'error');
            return;
        }

        try {
            // Update or add grenade
            if (this.editingGrenadeId) {
                const index = this.data.grenades.findIndex(g => g.id === this.editingGrenadeId);
                if (index !== -1) {
                    this.data.grenades[index] = grenade;
                }
                this.showToast('Граната обновлена');
                this.editingGrenadeId = null;
            } else {
                this.data.grenades.push(grenade);
                this.showToast('Граната добавлена');
            }

            // Save to server
            await this.saveToServer({ grenades: this.data.grenades });
            
            // Reset form
            e.target.reset();
            this.clearFilePreviews();
            
            // Refresh UI
            this.renderMaps();
            if (this.currentMap) {
                this.loadGrenades();
            }

        } catch (error) {
            console.error('Save grenade error:', error);
            this.showToast('Ошибка сохранения гранаты', 'error');
        }
    }

    simulateFileUpload(file, type = 'image') {
        if (!file || !file.name) return null;
        
        const folder = type === 'video' ? 'videos' : 'images';
        const timestamp = Date.now();
        const extension = file.name.split('.').pop();
        
        return `/uploads/${folder}/${type}_${timestamp}.${extension}`;
    }

    handleFilePreview(input) {
        const previewId = input.dataset.preview;
        const preview = document.getElementById(previewId);
        
        if (!preview) return;
        
        const file = input.files[0];
        
        if (file) {
            const isVideo = file.type.startsWith('video/');
            const fileSize = (file.size / (1024 * 1024)).toFixed(2);
            
            preview.innerHTML = `
                <div style="color: var(--color-success);">
                    ✅ ${isVideo ? '🎬' : '🖼️'} ${file.name}
                    <br><small>${fileSize} MB - готов к загрузке</small>
                </div>
            `;
            preview.classList.add('has-file');
        } else {
            const folder = input.name.includes('video') ? 'videos' : 'images';
            preview.innerHTML = `Файл будет загружен в /uploads/${folder}/`;
            preview.classList.remove('has-file');
        }
    }

    clearFilePreviews() {
        const previews = document.querySelectorAll('.file-preview');
        previews.forEach(preview => {
            const input = document.querySelector(`[data-preview="${preview.id}"]`);
            if (input) {
                const folder = input.name.includes('video') ? 'videos' : 'images';
                preview.innerHTML = `Файл будет загружен в /uploads/${folder}/`;
                preview.classList.remove('has-file');
            }
        });
    }

    async loadManageTable() {
        const container = document.getElementById('grenades-table');
        const searchInput = document.getElementById('manage-search');
        
        if (!container) return;

        const searchTerm = searchInput?.value.toLowerCase() || '';
        
        let grenades = [...this.data.grenades];

        if (searchTerm) {
            grenades = grenades.filter(g => 
                g.name.toLowerCase().includes(searchTerm) ||
                this.getMapName(g.mapId).toLowerCase().includes(searchTerm)
            );
        }

        if (grenades.length === 0) {
            container.innerHTML = '<div class="empty-state"><h3>Нет гранат для отображения</h3></div>';
            return;
        }

        container.innerHTML = `
            <div class="table-header">
                <div>Название</div>
                <div>Карта</div>
                <div>Сторона</div>
                <div class="hide-mobile">Тип</div>
                <div>Действия</div>
            </div>
            ${grenades.map(grenade => `
                <div class="table-row">
                    <div>${grenade.name}</div>
                    <div>${this.getMapName(grenade.mapId)}</div>
                    <div>${grenade.side}</div>
                    <div class="hide-mobile">${this.getTypeIcon(grenade.type)}</div>
                    <div class="table-actions">
                        <button class="btn btn--secondary btn--sm" data-action="edit" data-id="${grenade.id}">✏️</button>
                        <button class="btn btn--outline btn--sm" data-action="delete" data-id="${grenade.id}">🗑️</button>
                    </div>
                </div>
            `).join('')}
        `;

        // Add event listeners to action buttons
        setTimeout(() => {
            container.querySelectorAll('button[data-action]').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    e.preventDefault();
                    const action = btn.dataset.action;
                    const id = parseInt(btn.dataset.id);
                    
                    if (action === 'edit') {
                        this.editGrenade(id);
                    } else if (action === 'delete') {
                        this.deleteGrenade(id);
                    }
                });
            });
        }, 50);
    }

    getMapName(mapId) {
        const map = this.data.maps.find(m => m.id === mapId);
        return map ? map.name : mapId;
    }

    editGrenade(grenadeId) {
        const grenade = this.data.grenades.find(g => g.id === grenadeId);
        if (!grenade) return;

        this.switchAdminTab('add');
        
        const form = document.getElementById('add-grenade-form');
        if (form) {
            form.name.value = grenade.name;
            form.mapId.value = grenade.mapId;
            form.side.value = grenade.side;
            form.type.value = grenade.type;
            form.difficulty.value = grenade.difficulty;
            form.jumpThrow.checked = grenade.jumpThrow;
            form.description.value = grenade.description;
            form.instructions.value = grenade.instructions;
            form.x.value = grenade.coordinates?.x || '';
            form.y.value = grenade.coordinates?.y || '';
        }

        this.editingGrenadeId = grenadeId;
        this.showToast('Граната загружена для редактирования');
    }

    async deleteGrenade(grenadeId) {
        const grenade = this.data.grenades.find(g => g.id === grenadeId);
        if (!grenade) return;

        this.showConfirm(
            'Удалить гранату?', 
            `Граната "${grenade.name}" будет удалена без возможности восстановления.`,
            async () => {
                try {
                    this.data.grenades = this.data.grenades.filter(g => g.id !== grenadeId);
                    
                    await this.saveToServer({ grenades: this.data.grenades });
                    
                    this.loadManageTable();
                    this.renderMaps();
                    
                    if (this.currentMap) {
                        this.loadGrenades();
                    }
                    
                    this.showToast('Граната удалена');
                } catch (error) {
                    this.showToast('Ошибка удаления гранаты', 'error');
                }
            }
        );
    }

    updateAdminStats() {
        const totalEl = document.getElementById('admin-total-grenades');
        if (totalEl) totalEl.textContent = this.data.grenades.length;

        const types = ['smoke', 'flash', 'he', 'molotov'];
        types.forEach(type => {
            const count = this.data.grenades.filter(g => g.type === type).length;
            const el = document.getElementById(`${type}-count`);
            if (el) el.textContent = count;
        });

        const mapStats = document.getElementById('map-stats');
        if (mapStats) {
            const mapCounts = {};
            this.data.grenades.forEach(g => {
                mapCounts[g.mapId] = (mapCounts[g.mapId] || 0) + 1;
            });

            mapStats.innerHTML = Object.entries(mapCounts).map(([mapId, count]) => `
                <div class="type-stat">
                    <span>${this.getMapName(mapId)}:</span> 
                    <span>${count}</span>
                </div>
            `).join('') || '<div class="type-stat">Нет данных</div>';
        }
    }

    // Utility Methods
    showLoadingScreen() {
        const screen = document.getElementById('loading-screen');
        if (screen) screen.classList.remove('hidden');
    }

    hideLoadingScreen() {
        const screen = document.getElementById('loading-screen');
        if (screen) screen.classList.add('hidden');
    }

    showLoading(message = 'Загрузка...') {
        const indicator = document.getElementById('loading-indicator');
        const text = document.getElementById('loading-text');
        if (indicator) {
            if (text) text.textContent = message;
            indicator.classList.remove('hidden');
        }
    }

    hideLoading() {
        const indicator = document.getElementById('loading-indicator');
        if (indicator) {
            indicator.classList.add('hidden');
        }
    }

    showToast(message, type = 'success') {
        const toast = document.getElementById('toast');
        const messageEl = document.getElementById('toast-message');
        
        if (!toast || !messageEl) return;

        messageEl.textContent = message;
        
        toast.style.background = type === 'error' ? 'var(--color-error)' : 'var(--color-primary)';
        
        toast.classList.remove('hidden');
        toast.classList.add('show');
        
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.classList.add('hidden'), 250);
        }, 3000);
    }

    showConfirm(title, message, onConfirm) {
        const confirmTitle = document.getElementById('confirm-title');
        const confirmMessage = document.getElementById('confirm-message');
        
        if (confirmTitle) confirmTitle.textContent = title;
        if (confirmMessage) confirmMessage.textContent = message;
        
        this.confirmCallback = onConfirm;
        this.showModal('confirm-modal');
    }

    showModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('hidden');
            setTimeout(() => modal.classList.add('show'), 10);
        }
    }

    hideModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('show');
            setTimeout(() => modal.classList.add('hidden'), 250);
        }
    }

    confirmAction() {
        if (this.confirmCallback) {
            this.confirmCallback();
            this.confirmCallback = null;
        }
        this.hideModal('confirm-modal');
    }

    handleBackButton() {
        switch (this.currentScreen) {
            case 'map-screen':
                this.showScreen('main-screen');
                break;
            case 'grenade-detail-screen':
                this.showScreen('map-screen');
                break;
            case 'admin-screen':
                this.showScreen('main-screen');
                break;
            default:
                if (window.Telegram && window.Telegram.WebApp) {
                    window.Telegram.WebApp.close();
                }
        }
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM loaded, initializing CS2 Grenades Server App...');
    window.app = new CS2GrenadesServerApp();
});

// Handle Telegram Web App events
if (window.Telegram && window.Telegram.WebApp) {
    window.Telegram.WebApp.onEvent('themeChanged', () => {
        console.log('Theme changed');
    });
    
    window.Telegram.WebApp.onEvent('viewportChanged', () => {
        console.log('Viewport changed');
    });
}