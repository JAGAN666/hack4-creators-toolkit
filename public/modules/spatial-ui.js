/**
 * Spatial UI System
 * Creates immersive 3D user interfaces that work in VR/AR
 */

class SpatialUI {
    constructor(scene, camera, renderer, xrManager) {
        this.scene = scene;
        this.camera = camera;
        this.renderer = renderer;
        this.xrManager = xrManager;
        
        // UI Elements
        this.uiPanels = new Map();
        this.activePanel = null;
        this.uiRoot = new THREE.Group();
        
        // Interaction
        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();
        this.hoveredElement = null;
        this.selectedElement = null;
        
        // Animation
        this.animatedElements = [];
        
        // Settings
        this.settings = {
            panelDistance: 1.5, // Distance from user
            panelScale: 0.001,  // Scale factor for UI
            animationSpeed: 0.01,
            glowIntensity: 0.3
        };
        
        this.init();
    }
    
    init() {
        // Add UI root to scene
        this.scene.add(this.uiRoot);
        
        // Create main UI panels
        this.createMainMenu();
        this.createSettingsPanel();
        this.createCreativeTools();
        this.createPerformancePanel();
        
        // Setup interaction
        this.setupInteraction();
        
        console.log('✅ Spatial UI system initialized');
    }
    
    // === PANEL CREATION ===
    
    createMainMenu() {
        const panel = this.createPanel('main-menu', 'VR Studio', 400, 300);
        
        // Add buttons
        this.addButton(panel, 'Scenes', 0, 80, () => this.showSceneSelector());
        this.addButton(panel, 'Tools', 0, 40, () => this.showCreativeTools());
        this.addButton(panel, 'Settings', 0, 0, () => this.showSettings());
        this.addButton(panel, 'Exit VR', 0, -40, () => this.exitVR());
        
        // Position panel
        panel.position.set(0, 1.6, -this.settings.panelDistance);
        panel.visible = false;
        
        this.uiPanels.set('main-menu', panel);
    }
    
    createSettingsPanel() {
        const panel = this.createPanel('settings', 'Settings', 500, 400);
        
        // Quality settings
        this.addSlider(panel, 'Graphics Quality', -180, 120, 0.5, (value) => {
            console.log('Graphics quality:', value);
        });
        
        this.addSlider(panel, 'Audio Volume', -180, 80, 0.7, (value) => {
            console.log('Audio volume:', value);
        });
        
        this.addToggle(panel, 'Hand Tracking', -180, 40, true, (enabled) => {
            console.log('Hand tracking:', enabled);
        });
        
        this.addToggle(panel, 'Physics', -180, 0, true, (enabled) => {
            console.log('Physics:', enabled);
        });
        
        // Close button
        this.addButton(panel, 'Close', 0, -150, () => this.hidePanel('settings'));
        
        panel.position.set(1, 1.6, -this.settings.panelDistance);
        panel.visible = false;
        
        this.uiPanels.set('settings', panel);
    }
    
    createCreativeTools() {
        const panel = this.createPanel('tools', 'Creative Tools', 600, 500);
        
        // Tool categories
        const tools = [
            { name: '3D Modeling', icon: '🎨', action: () => this.activateTool('modeling') },
            { name: 'Sculpting', icon: '✨', action: () => this.activateTool('sculpting') },
            { name: 'Painting', icon: '🖌️', action: () => this.activateTool('painting') },
            { name: 'Animation', icon: '🎬', action: () => this.activateTool('animation') },
            { name: 'Materials', icon: '🌟', action: () => this.activateTool('materials') },
            { name: 'Lighting', icon: '💡', action: () => this.activateTool('lighting') }
        ];
        
        // Arrange tools in grid
        tools.forEach((tool, index) => {
            const x = (index % 2) * 120 - 60;
            const y = Math.floor(index / 2) * -60 + 100;
            
            this.addToolButton(panel, tool.name, tool.icon, x, y, tool.action);
        });
        
        // Close button
        this.addButton(panel, 'Close', 0, -200, () => this.hidePanel('tools'));
        
        panel.position.set(-1, 1.6, -this.settings.panelDistance);
        panel.visible = false;
        
        this.uiPanels.set('tools', panel);
    }
    
    createPerformancePanel() {
        const panel = this.createPanel('performance', 'Performance', 300, 200);
        
        // Performance metrics (these will be updated in real-time)
        this.performanceMetrics = {
            fps: this.addText(panel, 'FPS: --', -100, 60, 0x00ff00),
            objects: this.addText(panel, 'Objects: --', -100, 30, 0xffffff),
            triangles: this.addText(panel, 'Triangles: --', -100, 0, 0xffffff),
            memory: this.addText(panel, 'Memory: --', -100, -30, 0xffff00)
        };
        
        // Close button
        this.addButton(panel, 'Close', 0, -80, () => this.hidePanel('performance'));
        
        panel.position.set(0, 0.8, -this.settings.panelDistance);
        panel.visible = false;
        
        this.uiPanels.set('performance', panel);
    }
    
    // === UI ELEMENT CREATION ===
    
    createPanel(id, title, width, height) {
        const panel = new THREE.Group();
        panel.userData = { id, type: 'panel', interactive: false };
        
        // Background
        const bgGeometry = new THREE.PlaneGeometry(width * this.settings.panelScale, height * this.settings.panelScale);
        const bgMaterial = new THREE.MeshLambertMaterial({
            color: 0x1a1a1a,
            transparent: true,
            opacity: 0.8
        });
        const background = new THREE.Mesh(bgGeometry, bgMaterial);
        panel.add(background);
        
        // Border
        const borderGeometry = new THREE.RingGeometry(
            Math.sqrt(width * width + height * height) * this.settings.panelScale * 0.48,
            Math.sqrt(width * width + height * height) * this.settings.panelScale * 0.5,
            32
        );
        const borderMaterial = new THREE.MeshBasicMaterial({
            color: 0x00ffff,
            transparent: true,
            opacity: 0.6
        });
        const border = new THREE.Mesh(borderGeometry, borderMaterial);
        panel.add(border);
        
        // Title
        if (title) {
            const titleText = this.createText(title, 0x00ffff, 0.08);
            titleText.position.set(0, height * this.settings.panelScale * 0.4, 0.001);
            panel.add(titleText);
        }
        
        // Add to UI root
        this.uiRoot.add(panel);
        
        return panel;
    }
    
    addButton(panel, text, x, y, callback) {
        const button = new THREE.Group();
        button.userData = { type: 'button', callback, interactive: true };
        
        // Button background
        const bgGeometry = new THREE.PlaneGeometry(80 * this.settings.panelScale, 25 * this.settings.panelScale);
        const bgMaterial = new THREE.MeshLambertMaterial({
            color: 0x333333,
            transparent: true,
            opacity: 0.8
        });
        const background = new THREE.Mesh(bgGeometry, bgMaterial);
        button.add(background);
        
        // Button border
        const borderGeometry = new THREE.RingGeometry(
            40 * this.settings.panelScale * 0.9,
            40 * this.settings.panelScale,
            16
        );
        const borderMaterial = new THREE.MeshBasicMaterial({
            color: 0x666666,
            transparent: true,
            opacity: 0.8
        });
        const border = new THREE.Mesh(borderGeometry, borderMaterial);
        button.add(border);
        
        // Button text
        const buttonText = this.createText(text, 0xffffff, 0.04);
        buttonText.position.z = 0.001;
        button.add(buttonText);
        
        // Position button
        button.position.set(x * this.settings.panelScale, y * this.settings.panelScale, 0.002);
        
        // Store references for hover effects
        button.userData.background = background;
        button.userData.border = border;
        button.userData.text = buttonText;
        
        panel.add(button);
        return button;
    }
    
    addToolButton(panel, name, icon, x, y, callback) {
        const button = new THREE.Group();
        button.userData = { type: 'tool-button', callback, interactive: true };
        
        // Circular button background
        const bgGeometry = new THREE.CircleGeometry(30 * this.settings.panelScale, 16);
        const bgMaterial = new THREE.MeshLambertMaterial({
            color: 0x2a2a2a,
            transparent: true,
            opacity: 0.9
        });
        const background = new THREE.Mesh(bgGeometry, bgMaterial);
        button.add(background);
        
        // Icon (simplified - would use actual icon textures in production)
        const iconText = this.createText(icon, 0xffffff, 0.06);
        iconText.position.set(0, 5 * this.settings.panelScale, 0.001);
        button.add(iconText);
        
        // Tool name
        const nameText = this.createText(name, 0xcccccc, 0.025);
        nameText.position.set(0, -15 * this.settings.panelScale, 0.001);
        button.add(nameText);
        
        // Position button
        button.position.set(x * this.settings.panelScale, y * this.settings.panelScale, 0.002);
        
        // Store references
        button.userData.background = background;
        button.userData.icon = iconText;
        button.userData.name = nameText;
        
        panel.add(button);
        return button;
    }
    
    addSlider(panel, label, x, y, initialValue, callback) {
        const slider = new THREE.Group();
        slider.userData = { type: 'slider', value: initialValue, callback, interactive: true };
        
        // Label
        const labelText = this.createText(label, 0xffffff, 0.03);
        labelText.position.set(0, 10 * this.settings.panelScale, 0.001);
        slider.add(labelText);
        
        // Track
        const trackGeometry = new THREE.PlaneGeometry(100 * this.settings.panelScale, 3 * this.settings.panelScale);
        const trackMaterial = new THREE.MeshBasicMaterial({ color: 0x444444 });
        const track = new THREE.Mesh(trackGeometry, trackMaterial);
        slider.add(track);
        
        // Handle
        const handleGeometry = new THREE.CircleGeometry(6 * this.settings.panelScale, 8);
        const handleMaterial = new THREE.MeshLambertMaterial({ color: 0x00ffff });
        const handle = new THREE.Mesh(handleGeometry, handleMaterial);
        handle.position.set((initialValue - 0.5) * 100 * this.settings.panelScale, 0, 0.001);
        slider.add(handle);
        
        // Value text
        const valueText = this.createText(Math.round(initialValue * 100) + '%', 0x00ffff, 0.025);
        valueText.position.set(0, -15 * this.settings.panelScale, 0.001);
        slider.add(valueText);
        
        // Position slider
        slider.position.set(x * this.settings.panelScale, y * this.settings.panelScale, 0.002);
        
        // Store references
        slider.userData.track = track;
        slider.userData.handle = handle;
        slider.userData.valueText = valueText;
        
        panel.add(slider);
        return slider;
    }
    
    addToggle(panel, label, x, y, initialState, callback) {
        const toggle = new THREE.Group();
        toggle.userData = { type: 'toggle', state: initialState, callback, interactive: true };
        
        // Label
        const labelText = this.createText(label, 0xffffff, 0.03);
        labelText.position.set(-20 * this.settings.panelScale, 0, 0.001);
        toggle.add(labelText);
        
        // Toggle background
        const bgGeometry = new THREE.RoundedBoxGeometry(
            30 * this.settings.panelScale, 
            15 * this.settings.panelScale, 
            2 * this.settings.panelScale,
            2
        );
        const bgMaterial = new THREE.MeshLambertMaterial({
            color: initialState ? 0x00aa00 : 0x666666
        });
        const background = new THREE.Mesh(bgGeometry, bgMaterial);
        background.position.set(20 * this.settings.panelScale, 0, 0);
        toggle.add(background);
        
        // Toggle switch
        const switchGeometry = new THREE.SphereGeometry(6 * this.settings.panelScale, 8, 8);
        const switchMaterial = new THREE.MeshLambertMaterial({ color: 0xffffff });
        const toggleSwitch = new THREE.Mesh(switchGeometry, switchMaterial);
        toggleSwitch.position.set(
            (20 + (initialState ? 8 : -8)) * this.settings.panelScale,
            0,
            0.001
        );
        toggle.add(toggleSwitch);
        
        // Position toggle
        toggle.position.set(x * this.settings.panelScale, y * this.settings.panelScale, 0.002);
        
        // Store references
        toggle.userData.background = background;
        toggle.userData.switch = toggleSwitch;
        
        panel.add(toggle);
        return toggle;
    }
    
    addText(panel, text, x, y, color = 0xffffff) {
        const textMesh = this.createText(text, color, 0.03);
        textMesh.position.set(x * this.settings.panelScale, y * this.settings.panelScale, 0.001);
        panel.add(textMesh);
        return textMesh;
    }
    
    createText(text, color = 0xffffff, size = 0.05) {
        // Create text geometry (simplified - would use TextGeometry in production)
        const textGeometry = new THREE.PlaneGeometry(
            text.length * size * 8,
            size * 12
        );
        
        // Create canvas texture for text
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = 512;
        canvas.height = 128;
        
        ctx.fillStyle = '#' + color.toString(16).padStart(6, '0');
        ctx.font = '48px Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, 256, 64);
        
        const texture = new THREE.CanvasTexture(canvas);
        const material = new THREE.MeshBasicMaterial({
            map: texture,
            transparent: true
        });
        
        const textMesh = new THREE.Mesh(textGeometry, material);
        textMesh.userData.text = text;
        textMesh.userData.updateText = (newText) => {
            ctx.clearRect(0, 0, 512, 128);
            ctx.fillText(newText, 256, 64);
            texture.needsUpdate = true;
        };
        
        return textMesh;
    }
    
    // === INTERACTION ===
    
    setupInteraction() {
        // Mouse interaction for desktop mode
        this.renderer.domElement.addEventListener('mousemove', (event) => {
            this.onMouseMove(event);
        });
        
        this.renderer.domElement.addEventListener('click', (event) => {
            this.onMouseClick(event);
        });
        
        console.log('✅ Spatial UI interaction setup complete');
    }
    
    onMouseMove(event) {
        if (this.xrManager.isInXR()) return; // Use XR interaction in VR/AR
        
        // Update mouse coordinates
        const rect = this.renderer.domElement.getBoundingClientRect();
        this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
        
        // Perform raycast
        this.raycaster.setFromCamera(this.mouse, this.camera);
        const intersections = this.raycaster.intersectObjects(this.uiRoot.children, true);
        
        // Handle hover
        this.handleHover(intersections);
    }
    
    onMouseClick(event) {
        if (this.xrManager.isInXR()) return;
        
        this.raycaster.setFromCamera(this.mouse, this.camera);
        const intersections = this.raycaster.intersectObjects(this.uiRoot.children, true);
        
        this.handleClick(intersections);
    }
    
    handleHover(intersections) {
        let newHovered = null;
        
        // Find first interactive element
        for (const intersection of intersections) {
            let object = intersection.object;
            
            // Traverse up to find interactive element
            while (object && !object.userData.interactive) {
                object = object.parent;
            }
            
            if (object && object.userData.interactive) {
                newHovered = object;
                break;
            }
        }
        
        // Update hover state
        if (newHovered !== this.hoveredElement) {
            if (this.hoveredElement) {
                this.setHoverState(this.hoveredElement, false);
            }
            
            this.hoveredElement = newHovered;
            
            if (this.hoveredElement) {
                this.setHoverState(this.hoveredElement, true);
            }
        }
    }
    
    handleClick(intersections) {
        for (const intersection of intersections) {
            let object = intersection.object;
            
            // Traverse up to find interactive element
            while (object && !object.userData.interactive) {
                object = object.parent;
            }
            
            if (object && object.userData.interactive) {
                this.activateElement(object);
                break;
            }
        }
    }
    
    setHoverState(element, isHovered) {
        const userData = element.userData;
        
        switch (userData.type) {
            case 'button':
            case 'tool-button':
                if (userData.background) {
                    userData.background.material.color.setHex(isHovered ? 0x555555 : 0x333333);
                }
                if (userData.border) {
                    userData.border.material.color.setHex(isHovered ? 0x00ffff : 0x666666);
                }
                break;
                
            case 'toggle':
                if (userData.background) {
                    const baseColor = userData.state ? 0x00aa00 : 0x666666;
                    const hoverColor = userData.state ? 0x00cc00 : 0x888888;
                    userData.background.material.color.setHex(isHovered ? hoverColor : baseColor);
                }
                break;
        }
        
        // Change cursor
        this.renderer.domElement.style.cursor = isHovered ? 'pointer' : 'default';
    }
    
    activateElement(element) {
        const userData = element.userData;
        
        switch (userData.type) {
            case 'button':
            case 'tool-button':
                if (userData.callback) {
                    userData.callback();
                }
                this.showActivationEffect(element);
                break;
                
            case 'toggle':
                userData.state = !userData.state;
                this.updateToggleVisual(element);
                if (userData.callback) {
                    userData.callback(userData.state);
                }
                break;
                
            case 'slider':
                // Handle slider interaction (simplified)
                console.log('Slider clicked');
                break;
        }
    }
    
    updateToggleVisual(toggle) {
        const userData = toggle.userData;
        
        if (userData.background) {
            userData.background.material.color.setHex(userData.state ? 0x00aa00 : 0x666666);
        }
        
        if (userData.switch) {
            const targetX = (20 + (userData.state ? 8 : -8)) * this.settings.panelScale;
            
            // Animate switch position
            const animate = () => {
                const currentX = userData.switch.position.x;
                const diff = targetX - currentX;
                
                if (Math.abs(diff) > 0.001) {
                    userData.switch.position.x += diff * 0.2;
                    requestAnimationFrame(animate);
                }
            };
            animate();
        }
    }
    
    showActivationEffect(element) {
        // Create ripple effect
        const rippleGeometry = new THREE.RingGeometry(0, 50 * this.settings.panelScale, 16);
        const rippleMaterial = new THREE.MeshBasicMaterial({
            color: 0x00ffff,
            transparent: true,
            opacity: 0.5
        });
        const ripple = new THREE.Mesh(rippleGeometry, rippleMaterial);
        
        ripple.position.copy(element.position);
        ripple.position.z += 0.001;
        element.parent.add(ripple);
        
        // Animate ripple
        const startTime = performance.now();
        const animate = () => {
            const elapsed = performance.now() - startTime;
            const progress = elapsed / 300; // 300ms animation
            
            if (progress < 1) {
                ripple.scale.setScalar(progress);
                ripple.material.opacity = 0.5 * (1 - progress);
                requestAnimationFrame(animate);
            } else {
                element.parent.remove(ripple);
            }
        };
        animate();
    }
    
    // === PANEL MANAGEMENT ===
    
    showPanel(panelId) {
        const panel = this.uiPanels.get(panelId);
        if (!panel) return;
        
        // Hide current active panel
        if (this.activePanel && this.activePanel !== panel) {
            this.hidePanel(this.activePanel.userData.id);
        }
        
        panel.visible = true;
        this.activePanel = panel;
        
        // Animate in
        panel.scale.setScalar(0.1);
        panel.material?.forEach(mat => mat.opacity = 0);
        
        this.animatePanel(panel, { scale: 1, opacity: 1 }, 300);
    }
    
    hidePanel(panelId) {
        const panel = this.uiPanels.get(panelId);
        if (!panel) return;
        
        // Animate out
        this.animatePanel(panel, { scale: 0.1, opacity: 0 }, 200, () => {
            panel.visible = false;
            if (this.activePanel === panel) {
                this.activePanel = null;
            }
        });
    }
    
    animatePanel(panel, targetProps, duration, onComplete) {
        const startTime = performance.now();
        const startScale = panel.scale.x;
        
        const animate = () => {
            const elapsed = performance.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const easeProgress = 1 - Math.pow(1 - progress, 3); // Ease out cubic
            
            // Scale animation
            if (targetProps.scale !== undefined) {
                const scale = startScale + (targetProps.scale - startScale) * easeProgress;
                panel.scale.setScalar(scale);
            }
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            } else if (onComplete) {
                onComplete();
            }
        };
        animate();
    }
    
    // === TOOL ACTIONS ===
    
    showSceneSelector() {
        console.log('🎬 Opening scene selector...');
        // Would show scene selection interface
    }
    
    showCreativeTools() {
        this.showPanel('tools');
    }
    
    showSettings() {
        this.showPanel('settings');
    }
    
    exitVR() {
        if (this.xrManager) {
            this.xrManager.endXRSession();
        }
    }
    
    activateTool(toolName) {
        console.log(`🛠️ Activating tool: ${toolName}`);
        this.hidePanel('tools');
        // Would activate the specific creative tool
    }
    
    // === UPDATE METHODS ===
    
    update() {
        // Update performance metrics
        this.updatePerformanceMetrics();
        
        // Update animated elements
        this.updateAnimations();
        
        // Position panels relative to camera/user in VR
        if (this.xrManager.isInXR()) {
            this.updateVRPanelPositions();
        }
    }
    
    updatePerformanceMetrics() {
        if (!this.performanceMetrics) return;
        
        // Get performance info from renderer
        const info = this.renderer.info;
        
        // Update FPS (simplified)
        const fps = Math.round(1000 / 16.67); // Approximation
        this.performanceMetrics.fps.userData.updateText(`FPS: ${fps}`);
        
        // Update object count
        let objectCount = 0;
        this.scene.traverse(() => objectCount++);
        this.performanceMetrics.objects.userData.updateText(`Objects: ${objectCount}`);
        
        // Update triangle count
        this.performanceMetrics.triangles.userData.updateText(`Triangles: ${info.render.triangles.toLocaleString()}`);
        
        // Update memory usage
        if (performance.memory) {
            const memMB = Math.round(performance.memory.usedJSHeapSize / 1024 / 1024);
            this.performanceMetrics.memory.userData.updateText(`Memory: ${memMB}MB`);
        }
    }
    
    updateAnimations() {
        // Handle any ongoing UI animations
        this.animatedElements.forEach(element => {
            if (element.userData.animate) {
                element.userData.animate();
            }
        });
    }
    
    updateVRPanelPositions() {
        // Keep panels at comfortable viewing distance and angle in VR
        const cameraPosition = this.camera.position;
        const cameraRotation = this.camera.rotation;
        
        this.uiPanels.forEach(panel => {
            if (panel.visible) {
                // Position panel in front of user
                panel.position.set(
                    cameraPosition.x + Math.sin(cameraRotation.y) * -this.settings.panelDistance,
                    cameraPosition.y,
                    cameraPosition.z + Math.cos(cameraRotation.y) * -this.settings.panelDistance
                );
                
                // Make panel face user
                panel.lookAt(cameraPosition);
            }
        });
    }
    
    // === UTILITY METHODS ===
    
    toggleMainMenu() {
        if (this.activePanel?.userData.id === 'main-menu') {
            this.hidePanel('main-menu');
        } else {
            this.showPanel('main-menu');
        }
    }
    
    isAnyPanelVisible() {
        return this.activePanel !== null;
    }
    
    hideAllPanels() {
        this.uiPanels.forEach((panel, id) => {
            if (panel.visible) {
                this.hidePanel(id);
            }
        });
    }
}

// Export for use in main application
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SpatialUI;
} else if (typeof window !== 'undefined') {
    window.SpatialUI = SpatialUI;
}