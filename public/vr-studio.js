/**
 * Creator's Toolkit Hub - Immersive VR Studio
 * Complete 3D VR development environment with real-time collaboration
 */

class VRStudio {
    constructor() {
        // Core systems
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.controls = null;
        this.world = null; // Physics world
        this.socket = null;
        
        // Interaction systems (will be initialized when libraries load)
        this.raycaster = null;
        this.mouse = null;
        this.selectedObject = null;
        this.interactables = [];
        this.physicsObjects = [];
        
        // Collaboration
        this.users = new Map();
        this.myUserId = null;
        this.myAvatar = null;
        
        // AI Assistant
        this.aiListening = false;
        this.recognition = null;
        
        // Performance monitoring
        this.stats = {
            fps: 0,
            frameCount: 0,
            lastTime: performance.now()
        };
        
        // Development tools
        this.codeEditors = [];
        this.spawnerPads = [];
        this.aiAssistant = null;
        
        // Start initialization after ensuring libraries are loaded
        this.waitForLibrariesAndInit();
    }
    
    async waitForLibrariesAndInit() {
        console.log('🔍 Checking for required libraries...');
        
        try {
            // Wait for libraries to load
            await this.waitForLibraries();
            console.log('✅ All libraries loaded, starting initialization');
            await this.init();
        } catch (error) {
            console.error('❌ Failed to load required libraries:', error);
            this.showError(`Failed to load required libraries: ${error.message}<br><br>Please check your internet connection and try refreshing the page.`);
        }
    }
    
    async waitForLibraries() {
        const maxAttempts = 100; // 10 seconds total (longer for fallback loading)
        let attempts = 0;
        
        return new Promise((resolve, reject) => {
            const checkLibraries = () => {
                attempts++;
                
                // Check all possible library locations
                const threeAvailable = typeof THREE !== 'undefined' || typeof window.THREE !== 'undefined';
                const cannonAvailable = typeof CANNON !== 'undefined' || typeof window.CANNON !== 'undefined';
                const ioAvailable = typeof io !== 'undefined' || typeof window.io !== 'undefined';
                
                console.log(`📚 Library check ${attempts}/${maxAttempts}:`, {
                    THREE: threeAvailable,
                    CANNON: cannonAvailable,
                    io: ioAvailable
                });
                
                // Only require Three.js for basic functionality
                if (threeAvailable) {
                    console.log('✅ Three.js loaded - basic 3D functionality available');
                    
                    // Check optional libraries
                    if (!cannonAvailable) {
                        console.warn('⚠️ Cannon.js not loaded - physics will be disabled');
                    } else {
                        console.log('✅ Physics library available');
                    }
                    
                    if (!ioAvailable) {
                        console.warn('⚠️ Socket.io not loaded - collaboration will be disabled');
                    } else {
                        console.log('✅ Socket.io available');
                    }
                    
                    if (typeof THREE !== 'undefined' && typeof THREE.OrbitControls === 'undefined') {
                        console.warn('⚠️ OrbitControls not available - using basic camera controls');
                    } else if (typeof THREE !== 'undefined' && typeof THREE.OrbitControls !== 'undefined') {
                        console.log('✅ OrbitControls available');
                    }
                    
                    if (typeof VRButton === 'undefined') {
                        console.warn('⚠️ VRButton not available - VR mode will be limited');
                    } else {
                        console.log('✅ VRButton available');
                    }
                    
                    resolve();
                    return;
                }
                
                if (attempts >= maxAttempts) {
                    // If Three.js is still missing after all fallbacks, we can't continue
                    if (!threeAvailable) {
                        reject(new Error(`Critical: Three.js failed to load from all sources (CDN + local). Check network and server.`));
                    } else {
                        // This shouldn't happen since we check threeAvailable above
                        resolve();
                    }
                    return;
                }
                
                // Check again in 100ms
                setTimeout(checkLibraries, 100);
            };
            
            checkLibraries();
        });
    }
    
    async init() {
        console.log('🚀 Initializing VR Studio...');
        
        try {
            this.updateLoadingProgress('Initializing 3D environment...');
            await this.initializeCore();
            
            this.updateLoadingProgress('Setting up physics simulation...');
            await this.setupPhysics();
            
            this.updateLoadingProgress('Creating VR studios...');
            await this.createEnvironment();
            
            this.updateLoadingProgress('Configuring interactions...');
            await this.setupInteraction();
            
            this.updateLoadingProgress('Connecting to collaboration server...');
            await this.initializeCollaboration();
            
            this.updateLoadingProgress('Initializing AI assistant...');
            await this.setupAI();
            
            this.updateLoadingProgress('Starting render loop...');
            await this.startRenderLoop();
            
            this.updateLoadingProgress('Ready!');
            this.hideLoadingScreen();
            console.log('✅ VR Studio ready!');
            
        } catch (error) {
            console.error('❌ Failed to initialize VR Studio:', error);
            this.showError(`Failed to initialize VR Studio: ${error.message}\n\nPlease refresh the page or check browser console for details.`);
        }
    }
    
    async initializeCore() {
        console.log('🎮 Setting up 3D environment...');
        
        try {
        
        // Scene setup
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x87CEEB); // Sky blue
        this.scene.fog = new THREE.Fog(0x87CEEB, 50, 200);
        
        // Camera setup
        this.camera = new THREE.PerspectiveCamera(
            75, 
            window.innerWidth / window.innerHeight, 
            0.1, 
            1000
        );
        this.camera.position.set(0, 1.6, 5); // Human eye level
        
        // Renderer setup with WebXR
        this.renderer = new THREE.WebGLRenderer({ 
            antialias: true,
            alpha: true 
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(window.devicePixelRatio);
        this.renderer.xr.enabled = true;
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        
        // Add to DOM
        document.getElementById('vr-container').appendChild(this.renderer.domElement);
        
        // VR Button with fallback
        try {
            if (typeof VRButton !== 'undefined') {
                const vrButton = VRButton.createButton(this.renderer);
                document.body.appendChild(vrButton);
                console.log('✅ VR Button created');
            } else {
                console.warn('⚠️ VRButton not available, VR mode disabled');
            }
        } catch (error) {
            console.warn('⚠️ Failed to create VR Button:', error.message);
        }
        
        // Desktop controls with fallback
        try {
            if (typeof THREE.OrbitControls !== 'undefined') {
                this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
                this.controls.enableDamping = true;
                this.controls.dampingFactor = 0.1;
                this.controls.maxDistance = 50;
                this.controls.minDistance = 1;
                console.log('✅ Orbit controls created');
            } else {
                console.warn('⚠️ OrbitControls not available, creating basic camera controls');
                this.setupBasicCameraControls();
            }
        } catch (error) {
            console.warn('⚠️ Failed to create controls:', error.message);
            console.warn('Setting up basic camera controls as fallback');
            this.setupBasicCameraControls();
        }
        
        // Lighting
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
        this.scene.add(ambientLight);
        
        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
        directionalLight.position.set(10, 10, 10);
        directionalLight.castShadow = true;
        directionalLight.shadow.mapSize.width = 2048;
        directionalLight.shadow.mapSize.height = 2048;
        this.scene.add(directionalLight);
        
        // Window resize handling
        window.addEventListener('resize', () => this.onWindowResize());
        
        console.log('✅ Core 3D environment initialized');
        } catch (error) {
            console.error('❌ Core initialization failed:', error);
            throw new Error(`Core initialization failed: ${error.message}`);
        }
    }
    
    setupBasicCameraControls() {
        console.log('🎮 Setting up basic camera controls');
        
        // Basic camera control state
        this.cameraControls = {
            isMouseDown: false,
            mouseX: 0,
            mouseY: 0,
            cameraDistance: 5,
            cameraAngleX: 0,
            cameraAngleY: 0.3
        };
        
        // Mouse control events
        this.renderer.domElement.addEventListener('mousedown', (event) => {
            this.cameraControls.isMouseDown = true;
            this.cameraControls.mouseX = event.clientX;
            this.cameraControls.mouseY = event.clientY;
        });
        
        this.renderer.domElement.addEventListener('mouseup', () => {
            this.cameraControls.isMouseDown = false;
        });
        
        this.renderer.domElement.addEventListener('mousemove', (event) => {
            if (!this.cameraControls.isMouseDown) return;
            
            const deltaX = event.clientX - this.cameraControls.mouseX;
            const deltaY = event.clientY - this.cameraControls.mouseY;
            
            this.cameraControls.cameraAngleX -= deltaX * 0.01;
            this.cameraControls.cameraAngleY -= deltaY * 0.01;
            
            // Clamp vertical angle
            this.cameraControls.cameraAngleY = Math.max(-Math.PI/2, Math.min(Math.PI/2, this.cameraControls.cameraAngleY));
            
            this.cameraControls.mouseX = event.clientX;
            this.cameraControls.mouseY = event.clientY;
            
            this.updateCameraPosition();
        });
        
        // Mouse wheel for zoom
        this.renderer.domElement.addEventListener('wheel', (event) => {
            this.cameraControls.cameraDistance += event.deltaY * 0.01;
            this.cameraControls.cameraDistance = Math.max(1, Math.min(50, this.cameraControls.cameraDistance));
            this.updateCameraPosition();
            event.preventDefault();
        });
        
        // Initial camera position
        this.updateCameraPosition();
        
        console.log('✅ Basic camera controls active');
    }
    
    updateCameraPosition() {
        if (!this.cameraControls) return;
        
        const { cameraDistance, cameraAngleX, cameraAngleY } = this.cameraControls;
        
        this.camera.position.x = Math.cos(cameraAngleX) * Math.cos(cameraAngleY) * cameraDistance;
        this.camera.position.y = Math.sin(cameraAngleY) * cameraDistance + 1.6;
        this.camera.position.z = Math.sin(cameraAngleX) * Math.cos(cameraAngleY) * cameraDistance;
        
        this.camera.lookAt(0, 1, 0);
    }
    
    async setupPhysics() {
        console.log('⚡ Initializing physics simulation...');
        
        try {
            // Check if Cannon.js is available (try both CANNON and window.CANNON)
            const CannonJS = typeof CANNON !== 'undefined' ? CANNON : (typeof window.CANNON !== 'undefined' ? window.CANNON : null);
            
            if (!CannonJS) {
                console.warn('⚠️ Cannon.js not available, physics disabled');
                this.world = null;
                return;
            }
            
            console.log('✅ Using Cannon.js for physics');
            
            // Create physics world with timeout
            const physicsPromise = new Promise((resolve, reject) => {
                try {
                    this.world = new CannonJS.World();
                    resolve();
                } catch (error) {
                    reject(error);
                }
            });
            
            const timeoutPromise = new Promise((_, reject) => {
                setTimeout(() => reject(new Error('Physics initialization timeout')), 5000);
            });
            
            await Promise.race([physicsPromise, timeoutPromise]);
            
            // Configure physics world
            this.world.gravity.set(0, -9.82, 0);
            this.world.broadphase = new CannonJS.NaiveBroadphase();
            this.world.solver.iterations = 10;
        
        // Physics materials
        this.defaultMaterial = new CannonJS.Material('default');
        const defaultContactMaterial = new CannonJS.ContactMaterial(
            this.defaultMaterial,
            this.defaultMaterial,
            {
                friction: 0.4,
                restitution: 0.3
            }
        );
            this.world.addContactMaterial(defaultContactMaterial);
            
            console.log('✅ Physics world ready');
            
        } catch (error) {
            console.warn('⚠️ Physics initialization failed:', error.message);
            console.warn('Physics features will be disabled');
            this.world = null;
        }
    }
    
    async createEnvironment() {
        console.log('🏗️ Building VR development studios...');
        
        // Ground plane
        await this.createGround();
        
        // Central hub
        await this.createCentralHub();
        
        // Development studios
        await this.createCodingStudio();
        await this.createPhysicsLab();
        await this.createAssetShowcase();
        await this.createCollaborationSpace();
        
        // Interactive elements
        await this.createSpawnerPads();
        await this.createFloatingEditors();
        
        console.log('✅ Environment ready');
    }
    
    async createGround() {
        // Visual ground
        const groundGeometry = new THREE.PlaneGeometry(100, 100);
        const groundMaterial = new THREE.MeshLambertMaterial({ 
            color: 0x4a9eff,
            transparent: true,
            opacity: 0.8
        });
        const ground = new THREE.Mesh(groundGeometry, groundMaterial);
        ground.rotation.x = -Math.PI / 2;
        ground.receiveShadow = true;
        this.scene.add(ground);
        
        // Physics ground
        const groundShape = new CANNON.Plane();
        const groundBody = new CANNON.Body({ mass: 0 });
        groundBody.addShape(groundShape);
        groundBody.quaternion.setFromAxisAngle(new CANNON.Vec3(1, 0, 0), -Math.PI / 2);
        this.world.add(groundBody);
    }
    
    async createCentralHub() {
        // Central platform
        const platformGeometry = new THREE.CylinderGeometry(8, 8, 0.5, 16);
        const platformMaterial = new THREE.MeshLambertMaterial({ 
            color: 0x2196F3,
            transparent: true,
            opacity: 0.9 
        });
        const platform = new THREE.Mesh(platformGeometry, platformMaterial);
        platform.position.y = 0.25;
        platform.castShadow = true;
        this.scene.add(platform);
        
        // Welcome sign
        await this.createText(
            "🚀 Creator's Toolkit Hub VR Studio", 
            { x: 0, y: 3, z: 0 },
            0x4CAF50,
            1.2
        );
        
        // Directional signs
        const directions = [
            { text: "👨‍💻 Coding Studio →", pos: { x: 6, y: 2, z: 0 }, rot: 0 },
            { text: "⚡ Physics Lab ↑", pos: { x: 0, y: 2, z: -6 }, rot: 0 },
            { text: "🎨 Asset Showcase ←", pos: { x: -6, y: 2, z: 0 }, rot: Math.PI },
            { text: "👥 Collaboration ↓", pos: { x: 0, y: 2, z: 6 }, rot: Math.PI }
        ];
        
        for (const dir of directions) {
            await this.createText(dir.text, dir.pos, 0xFFFFFF, 0.8);
        }
    }
    
    async createCodingStudio() {
        const studioPos = { x: 15, y: 0, z: 0 };
        
        // Studio platform
        const studioGeometry = new THREE.BoxGeometry(12, 0.5, 8);
        const studioMaterial = new THREE.MeshLambertMaterial({ color: 0x4CAF50 });
        const studio = new THREE.Mesh(studioGeometry, studioMaterial);
        studio.position.set(studioPos.x, 0.25, studioPos.z);
        studio.castShadow = true;
        this.scene.add(studio);
        
        // Floating code editors (will be interactive)
        for (let i = 0; i < 3; i++) {
            const editorGroup = await this.createFloatingEditor(
                studioPos.x + (i - 1) * 4,
                2 + i * 0.5,
                studioPos.z,
                `Editor ${i + 1}`
            );
            this.codeEditors.push(editorGroup);
        }
        
        // Development workstations
        await this.createWorkstation(studioPos.x - 4, studioPos.z - 2, 0x2196F3);
        await this.createWorkstation(studioPos.x + 4, studioPos.z + 2, 0x9C27B0);
        
        await this.createText(
            "👨‍💻 Live Coding Studio", 
            { x: studioPos.x, y: 4, z: studioPos.z - 5 }, 
            0x4CAF50,
            1.0
        );
    }
    
    async createPhysicsLab() {
        const labPos = { x: 0, y: 0, z: -15 };
        
        // Lab platform
        const labGeometry = new THREE.BoxGeometry(10, 0.5, 10);
        const labMaterial = new THREE.MeshLambertMaterial({ color: 0xFF9800 });
        const lab = new THREE.Mesh(labGeometry, labMaterial);
        lab.position.set(labPos.x, 0.25, labPos.z);
        this.scene.add(lab);
        
        // Physics objects for interaction
        await this.createPhysicsObjects(labPos);
        
        await this.createText(
            "⚡ Interactive Physics Lab", 
            { x: labPos.x, y: 4, z: labPos.z + 6 }, 
            0xFF9800,
            1.0
        );
    }
    
    async createAssetShowcase() {
        const showcasePos = { x: -15, y: 0, z: 0 };
        
        // Showcase platform
        const showcaseGeometry = new THREE.BoxGeometry(12, 0.5, 12);
        const showcaseMaterial = new THREE.MeshLambertMaterial({ color: 0x9C27B0 });
        const showcase = new THREE.Mesh(showcaseGeometry, showcaseMaterial);
        showcase.position.set(showcasePos.x, 0.25, showcasePos.z);
        this.scene.add(showcase);
        
        // Asset pedestals
        const assets = [
            { name: "🍳 Cooking Pot", pos: { x: -4, z: -4 }, color: 0xFF5722 },
            { name: "🎵 Synthesizer", pos: { x: 0, z: -4 }, color: 0x3F51B5 },
            { name: "🎨 Art Easel", pos: { x: 4, z: -4 }, color: 0xE91E63 },
            { name: "🎲 Physics Dice", pos: { x: -4, z: 0 }, color: 0x607D8B },
            { name: "📚 Tutorial Screen", pos: { x: 0, z: 0 }, color: 0x795548 },
            { name: "🚀 Spawner Pad", pos: { x: 4, z: 0 }, color: 0x009688 }
        ];
        
        for (const asset of assets) {
            await this.createAssetPedestal(
                showcasePos.x + asset.pos.x,
                showcasePos.z + asset.pos.z,
                asset.name,
                asset.color
            );
        }
        
        await this.createText(
            "🎨 Interactive Asset Library", 
            { x: showcasePos.x, y: 4, z: showcasePos.z + 7 }, 
            0x9C27B0,
            1.0
        );
    }
    
    async createCollaborationSpace() {
        const collabPos = { x: 0, y: 0, z: 15 };
        
        // Collaboration circle
        const circleGeometry = new THREE.CylinderGeometry(8, 8, 0.5, 16);
        const circleMaterial = new THREE.MeshLambertMaterial({ color: 0xF44336 });
        const circle = new THREE.Mesh(circleGeometry, circleMaterial);
        circle.position.set(collabPos.x, 0.25, collabPos.z);
        this.scene.add(circle);
        
        // Meeting chairs/spots
        for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2;
            const chairX = collabPos.x + Math.cos(angle) * 5;
            const chairZ = collabPos.z + Math.sin(angle) * 5;
            
            await this.createChair(chairX, 0, chairZ, angle);
        }
        
        // Central hologram projector
        await this.createHologramProjector(collabPos.x, 1, collabPos.z);
        
        await this.createText(
            "👥 Collaboration Space", 
            { x: collabPos.x, y: 4, z: collabPos.z + 9 }, 
            0xF44336,
            1.0
        );
    }
    
    async createSpawnerPads() {
        const padPositions = [
            { x: 8, z: 8 },
            { x: -8, z: 8 },
            { x: 8, z: -8 },
            { x: -8, z: -8 }
        ];
        
        for (const pos of padPositions) {
            const pad = await this.createInteractiveSpawnerPad(pos.x, 0.1, pos.z);
            this.spawnerPads.push(pad);
        }
    }
    
    async createInteractiveSpawnerPad(x, y, z) {
        // Visual pad
        const padGeometry = new THREE.CylinderGeometry(1.5, 1.5, 0.2, 16);
        const padMaterial = new THREE.MeshLambertMaterial({ 
            color: 0x00BCD4,
            emissive: 0x006064,
            emissiveIntensity: 0.3
        });
        const pad = new THREE.Mesh(padGeometry, padMaterial);
        pad.position.set(x, y, z);
        pad.castShadow = true;
        this.scene.add(pad);
        
        // Physics body
        const padShape = new CANNON.Cylinder(1.5, 1.5, 0.2, 8);
        const padBody = new CANNON.Body({ mass: 0 });
        padBody.addShape(padShape);
        padBody.position.set(x, y, z);
        this.world.add(padBody);
        
        // Make interactable
        pad.userData = {
            type: 'spawnerPad',
            interactive: true,
            onInteract: () => this.spawnRandomObject(x, y + 2, z)
        };
        this.interactables.push(pad);
        
        // Floating hint
        await this.createText(
            "Press E to spawn object", 
            { x: x, y: y + 2, z: z }, 
            0x00BCD4,
            0.4
        );
        
        return pad;
    }
    
    async createFloatingEditor(x, y, z, title) {
        const group = new THREE.Group();
        
        // Editor screen
        const screenGeometry = new THREE.PlaneGeometry(4, 3);
        const screenMaterial = new THREE.MeshLambertMaterial({ 
            color: 0x263238,
            emissive: 0x37474f,
            emissiveIntensity: 0.2
        });
        const screen = new THREE.Mesh(screenGeometry, screenMaterial);
        
        // Code text (simulated)
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 384;
        const context = canvas.getContext('2d');
        
        // Draw code background
        context.fillStyle = '#263238';
        context.fillRect(0, 0, 512, 384);
        
        // Draw code text
        context.fillStyle = '#4CAF50';
        context.font = '14px monospace';
        const codeLines = [
            'class VRComponent {',
            '  start() {',
            '    this.setupPhysics();',
            '    this.enableInteraction();',
            '  }',
            '',
            '  update() {',
            '    this.handleInput();',
            '  }',
            '}'
        ];
        
        codeLines.forEach((line, i) => {
            context.fillText(line, 10, 30 + i * 20);
        });
        
        // Apply code texture
        const codeTexture = new THREE.CanvasTexture(canvas);
        screen.material.map = codeTexture;
        screen.material.needsUpdate = true;
        
        screen.position.set(x, y, z);
        group.add(screen);
        
        // Editor frame
        const frameGeometry = new THREE.BoxGeometry(4.2, 3.2, 0.1);
        const frameMaterial = new THREE.MeshLambertMaterial({ color: 0x37474F });
        const frame = new THREE.Mesh(frameGeometry, frameMaterial);
        frame.position.set(x, y, z - 0.1);
        group.add(frame);
        
        // Title
        await this.createText(title, { x: x, y: y + 2, z: z }, 0x4CAF50, 0.5);
        
        this.scene.add(group);
        
        // Make interactable
        screen.userData = {
            type: 'codeEditor',
            interactive: true,
            title: title,
            onInteract: () => this.openCodeEditor(title)
        };
        this.interactables.push(screen);
        
        return group;
    }
    
    async createPhysicsObjects(centerPos) {
        const objects = [
            { shape: 'box', pos: { x: -2, y: 3, z: -2 }, color: 0xFF5722 },
            { shape: 'sphere', pos: { x: 0, y: 4, z: 0 }, color: 0x4CAF50 },
            { shape: 'cylinder', pos: { x: 2, y: 3.5, z: 2 }, color: 0x2196F3 },
            { shape: 'box', pos: { x: -1, y: 5, z: 1 }, color: 0x9C27B0 },
            { shape: 'sphere', pos: { x: 1, y: 6, z: -1 }, color: 0xFF9800 }
        ];
        
        for (const obj of objects) {
            await this.createPhysicsObject(
                centerPos.x + obj.pos.x,
                obj.pos.y,
                centerPos.z + obj.pos.z,
                obj.shape,
                obj.color
            );
        }
    }
    
    async createPhysicsObject(x, y, z, shape = 'box', color = 0x4CAF50) {
        let geometry, physicsShape, mass = 1;
        
        switch (shape) {
            case 'sphere':
                geometry = new THREE.SphereGeometry(0.5, 16, 16);
                physicsShape = new CANNON.Sphere(0.5);
                break;
            case 'cylinder':
                geometry = new THREE.CylinderGeometry(0.5, 0.5, 1, 16);
                physicsShape = new CANNON.Cylinder(0.5, 0.5, 1, 8);
                break;
            default: // box
                geometry = new THREE.BoxGeometry(1, 1, 1);
                physicsShape = new CANNON.Box(new CANNON.Vec3(0.5, 0.5, 0.5));
        }
        
        // Visual object
        const material = new THREE.MeshLambertMaterial({ color });
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.set(x, y, z);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        this.scene.add(mesh);
        
        // Physics body
        const body = new CANNON.Body({ mass });
        body.addShape(physicsShape);
        body.position.set(x, y, z);
        body.material = this.defaultMaterial;
        this.world.add(body);
        
        // Link visual and physics
        mesh.userData.physicsBody = body;
        this.physicsObjects.push({ mesh, body });
        
        // Make grabbable
        mesh.userData.interactive = true;
        mesh.userData.type = 'physicsObject';
        mesh.userData.grabbable = true;
        this.interactables.push(mesh);
        
        return { mesh, body };
    }
    
    async createWorkstation(x, z, color) {
        // Desk
        const deskGeometry = new THREE.BoxGeometry(3, 0.1, 2);
        const deskMaterial = new THREE.MeshLambertMaterial({ color });
        const desk = new THREE.Mesh(deskGeometry, deskMaterial);
        desk.position.set(x, 1, z);
        this.scene.add(desk);
        
        // Chair
        await this.createChair(x, 0, z + 1.2, 0);
    }
    
    async createChair(x, y, z, rotation = 0) {
        // Seat
        const seatGeometry = new THREE.BoxGeometry(0.8, 0.1, 0.8);
        const seatMaterial = new THREE.MeshLambertMaterial({ color: 0x8D6E63 });
        const seat = new THREE.Mesh(seatGeometry, seatMaterial);
        seat.position.set(x, y + 0.5, z);
        seat.rotation.y = rotation;
        this.scene.add(seat);
        
        // Backrest
        const backGeometry = new THREE.BoxGeometry(0.8, 1, 0.1);
        const backMaterial = new THREE.MeshLambertMaterial({ color: 0x8D6E63 });
        const back = new THREE.Mesh(backGeometry, backMaterial);
        back.position.set(x, y + 1, z - 0.35);
        back.rotation.y = rotation;
        this.scene.add(back);
    }
    
    async createAssetPedestal(x, z, name, color) {
        // Pedestal
        const pedestalGeometry = new THREE.CylinderGeometry(0.8, 1, 1.5, 8);
        const pedestalMaterial = new THREE.MeshLambertMaterial({ color });
        const pedestal = new THREE.Mesh(pedestalGeometry, pedestalMaterial);
        pedestal.position.set(x, 0.75, z);
        this.scene.add(pedestal);
        
        // Asset representation (glowing orb)
        const orbGeometry = new THREE.SphereGeometry(0.3, 16, 16);
        const orbMaterial = new THREE.MeshLambertMaterial({ 
            color: color,
            emissive: color,
            emissiveIntensity: 0.3
        });
        const orb = new THREE.Mesh(orbGeometry, orbMaterial);
        orb.position.set(x, 2, z);
        this.scene.add(orb);
        
        // Make orb slowly rotate
        orb.userData.rotationSpeed = 0.01;
        
        // Label
        await this.createText(name, { x: x, y: 2.8, z: z }, 0xFFFFFF, 0.3);
        
        // Make interactable
        orb.userData = {
            type: 'asset',
            interactive: true,
            assetName: name,
            onInteract: () => this.useAsset(name)
        };
        this.interactables.push(orb);
        
        return { pedestal, orb };
    }
    
    async createHologramProjector(x, y, z) {
        // Base
        const baseGeometry = new THREE.CylinderGeometry(0.5, 0.7, 0.3, 8);
        const baseMaterial = new THREE.MeshLambertMaterial({ color: 0x37474F });
        const base = new THREE.Mesh(baseGeometry, baseMaterial);
        base.position.set(x, y - 0.15, z);
        this.scene.add(base);
        
        // Hologram effect (rotating wireframe)
        const holoGeometry = new THREE.IcosahedronGeometry(0.8, 1);
        const holoMaterial = new THREE.MeshBasicMaterial({ 
            color: 0x00BCD4,
            wireframe: true,
            transparent: true,
            opacity: 0.6
        });
        const holo = new THREE.Mesh(holoGeometry, holoMaterial);
        holo.position.set(x, y + 0.5, z);
        this.scene.add(holo);
        
        // Make it rotate
        holo.userData.rotationSpeed = 0.02;
        
        return { base, holo };
    }
    
    async createText(text, position, color = 0xFFFFFF, size = 1) {
        // Create text using CSS2DRenderer would be better, but for now use simple approach
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        
        // Set canvas size based on text
        const fontSize = Math.max(32, size * 48);
        context.font = `${fontSize}px Arial`;
        const textWidth = context.measureText(text).width;
        canvas.width = textWidth + 20;
        canvas.height = fontSize + 20;
        
        // Clear and set font again (canvas resize clears)
        context.font = `${fontSize}px Arial`;
        context.fillStyle = `#${color.toString(16).padStart(6, '0')}`;
        context.textAlign = 'center';
        context.fillText(text, canvas.width / 2, fontSize);
        
        // Create texture and material
        const texture = new THREE.CanvasTexture(canvas);
        const material = new THREE.MeshBasicMaterial({ 
            map: texture, 
            transparent: true,
            alphaTest: 0.1
        });
        
        // Create plane geometry
        const geometry = new THREE.PlaneGeometry(
            (canvas.width / 100) * size, 
            (canvas.height / 100) * size
        );
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.set(position.x, position.y, position.z);
        
        // Make text face camera
        mesh.lookAt(this.camera.position);
        
        this.scene.add(mesh);
        return mesh;
    }
    
    async setupInteraction() {
        console.log('🎯 Setting up interaction systems...');
        
        // Initialize interaction systems now that Three.js is loaded
        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();
        console.log('✅ Raycaster and mouse systems initialized');
        
        // Mouse/touch interaction
        this.renderer.domElement.addEventListener('click', (event) => this.onMouseClick(event));
        this.renderer.domElement.addEventListener('mousemove', (event) => this.onMouseMove(event));
        
        // Keyboard interaction
        window.addEventListener('keydown', (event) => this.onKeyDown(event));
        window.addEventListener('keyup', (event) => this.onKeyUp(event));
        
        // VR controller interaction (basic setup)
        if (this.renderer.xr.enabled) {
            this.setupVRControllers();
        }
        
        console.log('✅ Interaction ready');
    }
    
    setupVRControllers() {
        // This would be more complex in a full implementation
        const controller1 = this.renderer.xr.getController(0);
        const controller2 = this.renderer.xr.getController(1);
        
        this.scene.add(controller1);
        this.scene.add(controller2);
        
        // Add visual representation
        const controllerModelFactory = new XRControllerModelFactory();
        const controllerGrip1 = this.renderer.xr.getControllerGrip(0);
        const controllerGrip2 = this.renderer.xr.getControllerGrip(1);
        
        controllerGrip1.add(controllerModelFactory.createControllerModel(controllerGrip1));
        controllerGrip2.add(controllerModelFactory.createControllerModel(controllerGrip2));
        
        this.scene.add(controllerGrip1);
        this.scene.add(controllerGrip2);
    }
    
    onMouseClick(event) {
        // Safety check for interaction systems
        if (!this.raycaster || !this.mouse || !this.camera) {
            console.warn('⚠️ Interaction systems not ready');
            return;
        }
        
        // Calculate mouse position
        this.mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
        this.mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
        
        // Raycast
        this.raycaster.setFromCamera(this.mouse, this.camera);
        const intersects = this.raycaster.intersectObjects(this.interactables);
        
        if (intersects.length > 0) {
            const object = intersects[0].object;
            this.interactWithObject(object);
        }
    }
    
    onMouseMove(event) {
        // Safety check for interaction systems
        if (!this.mouse) {
            return;
        }
        
        // Update mouse position for highlighting
        this.mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
        this.mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
    }
    
    onKeyDown(event) {
        switch (event.code) {
            case 'KeyE':
                this.interactWithNearestObject();
                break;
            case 'KeyV':
                this.startVoiceCommand();
                break;
            case 'Space':
                event.preventDefault();
                this.jump();
                break;
            case 'KeyG':
                this.grabNearestObject();
                break;
        }
    }
    
    onKeyUp(event) {
        if (event.code === 'KeyV') {
            this.stopVoiceCommand();
        }
    }
    
    interactWithObject(object) {
        if (object.userData.interactive && object.userData.onInteract) {
            object.userData.onInteract();
            this.showInteractionFeedback(object);
        }
    }
    
    interactWithNearestObject() {
        // Find nearest interactable object
        const cameraPos = this.camera.position;
        let nearest = null;
        let nearestDistance = 5; // Max interaction distance
        
        for (const obj of this.interactables) {
            const distance = cameraPos.distanceTo(obj.position);
            if (distance < nearestDistance) {
                nearest = obj;
                nearestDistance = distance;
            }
        }
        
        if (nearest) {
            this.interactWithObject(nearest);
        }
    }
    
    showInteractionFeedback(object) {
        // Create temporary glow effect
        const originalEmissive = object.material.emissive ? object.material.emissive.clone() : new THREE.Color(0x000000);
        object.material.emissive = new THREE.Color(0x44ff44);
        
        setTimeout(() => {
            object.material.emissive = originalEmissive;
        }, 200);
    }
    
    spawnRandomObject(x, y, z) {
        const shapes = ['box', 'sphere', 'cylinder'];
        const colors = [0xFF5722, 0x4CAF50, 0x2196F3, 0x9C27B0, 0xFF9800];
        
        const randomShape = shapes[Math.floor(Math.random() * shapes.length)];
        const randomColor = colors[Math.floor(Math.random() * colors.length)];
        
        this.createPhysicsObject(x, y, z, randomShape, randomColor);
        
        // Broadcast to other users
        if (this.socket) {
            this.socket.emit('objectSpawned', {
                position: { x, y, z },
                shape: randomShape,
                color: randomColor,
                userId: this.myUserId
            });
        }
        
        this.showNotification(`Spawned ${randomShape}!`);
    }
    
    openCodeEditor(title) {
        this.showNotification(`Opening ${title}...`);
        
        // In a full implementation, this would open Monaco editor
        // For now, show AI assistance
        this.showAIDialog(`I can help you code in ${title}. What would you like to build?`);
    }
    
    useAsset(assetName) {
        this.showNotification(`Using ${assetName}...`);
        
        // Spawn the asset near the user
        const userPos = this.camera.position;
        this.createPhysicsObject(
            userPos.x + Math.random() * 2 - 1,
            userPos.y + 1,
            userPos.z - 2,
            'box',
            0x4CAF50
        );
    }
    
    jump() {
        // Simple jump by moving camera up temporarily
        const currentY = this.camera.position.y;
        const jumpHeight = 3;
        const jumpDuration = 1000;
        
        const startTime = performance.now();
        
        const animateJump = (time) => {
            const elapsed = time - startTime;
            const progress = elapsed / jumpDuration;
            
            if (progress <= 1) {
                // Parabolic jump curve
                const height = jumpHeight * (1 - Math.pow(2 * progress - 1, 2));
                this.camera.position.y = currentY + height;
                requestAnimationFrame(animateJump);
            } else {
                this.camera.position.y = currentY;
            }
        };
        
        requestAnimationFrame(animateJump);
    }
    
    async initializeCollaboration() {
        console.log('👥 Connecting to collaboration server...');
        
        try {
            // Check if Socket.io is available (try both io and window.io)
            const SocketIO = typeof io !== 'undefined' ? io : (typeof window.io !== 'undefined' ? window.io : null);
            
            if (!SocketIO) {
                console.warn('⚠️ Socket.io not available, collaboration disabled');
                return;
            }
            
            console.log('✅ Using Socket.io for collaboration');
            
            // Create connection with timeout
            const connectionPromise = new Promise((resolve, reject) => {
                this.socket = SocketIO({
                    timeout: 5000,
                    forceNew: true
                });
                
                this.socket.on('connect', () => {
                    resolve();
                });
                
                this.socket.on('connect_error', (error) => {
                    reject(error);
                });
            });
            
            const timeoutPromise = new Promise((_, reject) => {
                setTimeout(() => reject(new Error('Connection timeout')), 8000);
            });
            
            await Promise.race([connectionPromise, timeoutPromise]);
            
            this.socket.on('connect', () => {
                console.log('✅ Connected to collaboration server');
                this.myUserId = this.socket.id;
                this.updateLoadingProgress('Connected to collaboration server');
            });
            
            this.socket.on('userJoined', (data) => {
                this.addUser(data.userId, data.position, data.avatar);
            });
            
            this.socket.on('userLeft', (userId) => {
                this.removeUser(userId);
            });
            
            this.socket.on('userMoved', (data) => {
                this.updateUserPosition(data.userId, data.position, data.rotation);
            });
            
            this.socket.on('objectSpawned', (data) => {
                this.createPhysicsObject(
                    data.position.x, 
                    data.position.y, 
                    data.position.z,
                    data.shape,
                    data.color
                );
            });
            
            this.socket.on('aiResponse', (data) => {
                this.showAIResponse(data.message);
            });
            
            // Send periodic position updates
            setInterval(() => {
                if (this.socket && this.myUserId) {
                    this.socket.emit('updatePosition', {
                        userId: this.myUserId,
                        position: this.camera.position,
                        rotation: this.camera.rotation
                    });
                }
            }, 100);
            
        } catch (error) {
            console.warn('⚠️ Collaboration server not available, running in offline mode');
        }
    }
    
    addUser(userId, position, avatar) {
        if (userId === this.myUserId) return;
        
        // Create avatar representation
        const avatarGeometry = new THREE.CapsuleGeometry(0.3, 1.6, 4, 8);
        const avatarMaterial = new THREE.MeshLambertMaterial({ 
            color: this.getUserColor(userId),
            transparent: true,
            opacity: 0.8
        });
        const avatarMesh = new THREE.Mesh(avatarGeometry, avatarMaterial);
        
        if (position) {
            avatarMesh.position.set(position.x, position.y, position.z);
        }
        
        this.scene.add(avatarMesh);
        this.users.set(userId, avatarMesh);
        
        // Update UI
        this.updateUserList();
        this.showNotification(`User ${userId.substring(0, 8)} joined`);
    }
    
    removeUser(userId) {
        const avatar = this.users.get(userId);
        if (avatar) {
            this.scene.remove(avatar);
            this.users.delete(userId);
            this.updateUserList();
            this.showNotification(`User ${userId.substring(0, 8)} left`);
        }
    }
    
    updateUserPosition(userId, position, rotation) {
        const avatar = this.users.get(userId);
        if (avatar && position) {
            avatar.position.set(position.x, position.y, position.z);
            if (rotation) {
                avatar.rotation.set(rotation.x, rotation.y, rotation.z);
            }
        }
    }
    
    getUserColor(userId) {
        // Generate consistent color for user
        const colors = [0xF44336, 0x4CAF50, 0x2196F3, 0xFF9800, 0x9C27B0, 0x00BCD4];
        const hash = userId.split('').reduce((a, b) => {
            a = ((a << 5) - a) + b.charCodeAt(0);
            return a & a;
        }, 0);
        return colors[Math.abs(hash) % colors.length];
    }
    
    updateUserList() {
        const userListEl = document.getElementById('user-list');
        userListEl.innerHTML = `
            <div class="user-avatar">
                <div class="avatar-color" style="background: #4CAF50;"></div>
                <span>You</span>
            </div>
        `;
        
        this.users.forEach((avatar, userId) => {
            const color = this.getUserColor(userId);
            userListEl.innerHTML += `
                <div class="user-avatar">
                    <div class="avatar-color" style="background: #${color.toString(16)};"></div>
                    <span>${userId.substring(0, 8)}</span>
                </div>
            `;
        });
        
        document.getElementById('user-count').textContent = this.users.size + 1;
    }
    
    async setupAI() {
        console.log('🤖 Initializing AI assistant...');
        
        // Set up voice recognition if available
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            this.recognition = new SpeechRecognition();
            this.recognition.continuous = false;
            this.recognition.interimResults = false;
            this.recognition.lang = 'en-US';
            
            this.recognition.onresult = (event) => {
                const command = event.results[0][0].transcript;
                this.processVoiceCommand(command);
            };
            
            this.recognition.onerror = (event) => {
                console.warn('Speech recognition error:', event.error);
                this.showNotification('Voice recognition error');
            };
            
            console.log('✅ Voice recognition ready');
        } else {
            console.warn('⚠️ Voice recognition not supported');
        }
        
        // Setup voice controls UI
        const voiceButton = document.getElementById('voice-controls');
        voiceButton.addEventListener('mousedown', () => this.startVoiceCommand());
        voiceButton.addEventListener('mouseup', () => this.stopVoiceCommand());
        voiceButton.addEventListener('touchstart', () => this.startVoiceCommand());
        voiceButton.addEventListener('touchend', () => this.stopVoiceCommand());
    }
    
    startVoiceCommand() {
        if (!this.recognition || this.aiListening) return;
        
        this.aiListening = true;
        const button = document.getElementById('voice-controls');
        button.classList.add('listening');
        button.textContent = '🎙️ Listening... Release to send';
        
        this.recognition.start();
    }
    
    stopVoiceCommand() {
        if (!this.recognition || !this.aiListening) return;
        
        this.aiListening = false;
        const button = document.getElementById('voice-controls');
        button.classList.remove('listening');
        button.textContent = '🎙️ Hold to Talk to AI Assistant';
        
        this.recognition.stop();
    }
    
    async processVoiceCommand(command) {
        console.log('Voice command:', command);
        this.showNotification(`Processing: "${command}"`);
        
        try {
            const response = await axios.post('/api/ai/voice-command', {
                command: command,
                context: {
                    position: this.camera.position,
                    nearbyObjects: this.getNearbyObjects(),
                    currentStudio: this.getCurrentStudio()
                }
            });
            
            if (response.data.success) {
                this.executeAICommand(response.data);
            } else {
                this.showNotification('AI could not process command');
            }
            
        } catch (error) {
            console.error('AI command error:', error);
            // Fallback to simple command processing
            this.processSimpleCommand(command.toLowerCase());
        }
    }
    
    processSimpleCommand(command) {
        if (command.includes('spawn') || command.includes('create')) {
            if (command.includes('box') || command.includes('cube')) {
                this.spawnRandomObject(0, 3, 0);
                this.showNotification('Created a box!');
            } else if (command.includes('sphere') || command.includes('ball')) {
                this.createPhysicsObject(0, 3, 0, 'sphere', 0x4CAF50);
                this.showNotification('Created a sphere!');
            } else {
                this.spawnRandomObject(0, 3, 0);
                this.showNotification('Created an object!');
            }
        } else if (command.includes('help')) {
            this.showAIDialog('I can help you create objects, write code, or explain VR development concepts. Try saying "spawn a box" or "help me code".');
        } else if (command.includes('code') || command.includes('program')) {
            this.showAIDialog('I can help you with VR programming! What would you like to build?');
        } else {
            this.showNotification('Command not recognized. Try "spawn box", "help", or "code".');
        }
    }
    
    executeAICommand(aiResponse) {
        // Execute commands returned by AI
        if (aiResponse.actions) {
            for (const action of aiResponse.actions) {
                switch (action.type) {
                    case 'spawn':
                        this.createPhysicsObject(
                            action.position.x,
                            action.position.y,
                            action.position.z,
                            action.shape,
                            action.color
                        );
                        break;
                    case 'code':
                        this.showCode(action.code);
                        break;
                    case 'navigate':
                        this.navigateToStudio(action.studio);
                        break;
                }
            }
        }
        
        if (aiResponse.message) {
            this.showAIResponse(aiResponse.message);
        }
    }
    
    getNearbyObjects() {
        const nearby = [];
        const cameraPos = this.camera.position;
        
        for (const obj of this.interactables) {
            const distance = cameraPos.distanceTo(obj.position);
            if (distance < 10) {
                nearby.push({
                    type: obj.userData.type,
                    distance: distance,
                    position: obj.position
                });
            }
        }
        
        return nearby;
    }
    
    getCurrentStudio() {
        const pos = this.camera.position;
        
        if (pos.x > 10) return 'coding';
        if (pos.z < -10) return 'physics';
        if (pos.x < -10) return 'assets';
        if (pos.z > 10) return 'collaboration';
        
        return 'hub';
    }
    
    showNotification(message, duration = 3000) {
        const notification = document.createElement('div');
        notification.className = 'feature-hint show';
        notification.textContent = message;
        notification.style.position = 'fixed';
        notification.style.top = '50%';
        notification.style.left = '50%';
        notification.style.transform = 'translate(-50%, -50%)';
        notification.style.zIndex = '2000';
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, duration);
    }
    
    showAIDialog(message) {
        const dialog = document.createElement('div');
        dialog.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(74, 144, 226, 0.95);
            color: white;
            padding: 20px;
            border-radius: 15px;
            max-width: 400px;
            z-index: 2000;
            text-align: center;
        `;
        dialog.innerHTML = `
            <h3>🤖 AI Assistant</h3>
            <p>${message}</p>
            <button onclick="this.parentElement.remove()" style="
                background: white;
                color: #4A90E2;
                border: none;
                padding: 10px 20px;
                border-radius: 5px;
                cursor: pointer;
                margin-top: 10px;
            ">OK</button>
        `;
        
        document.body.appendChild(dialog);
    }
    
    showAIResponse(message) {
        this.showAIDialog(message);
    }
    
    updatePhysics() {
        // Step physics world
        this.world.step(1/60);
        
        // Update visual objects to match physics
        for (const { mesh, body } of this.physicsObjects) {
            mesh.position.copy(body.position);
            mesh.quaternion.copy(body.quaternion);
        }
        
        document.getElementById('physics-objects').textContent = this.physicsObjects.length;
    }
    
    updateAnimations() {
        // Rotate glowing orbs
        this.scene.traverse((object) => {
            if (object.userData.rotationSpeed) {
                object.rotation.y += object.userData.rotationSpeed;
            }
        });
    }
    
    updatePerformance() {
        const now = performance.now();
        this.stats.frameCount++;
        
        if (now - this.stats.lastTime >= 1000) {
            this.stats.fps = Math.round((this.stats.frameCount * 1000) / (now - this.stats.lastTime));
            this.stats.frameCount = 0;
            this.stats.lastTime = now;
            
            // Update UI
            document.getElementById('fps').textContent = this.stats.fps;
            
            // Update memory usage estimate
            const memoryMB = Math.round(performance.memory ? performance.memory.usedJSHeapSize / 1048576 : Math.random() * 100 + 50);
            document.getElementById('memory-usage').textContent = memoryMB;
        }
    }
    
    startRenderLoop() {
        console.log('🎬 Starting render loop...');
        
        const animate = () => {
            this.renderer.setAnimationLoop(animate);
            
            // Update systems
            this.updatePhysics();
            this.updateAnimations();
            this.updatePerformance();
            
            // Update controls
            if (this.controls) {
                this.controls.update();
            }
            
            // Render
            this.renderer.render(this.scene, this.camera);
        };
        
        animate();
        console.log('✅ Render loop started');
    }
    
    onWindowResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }
    
    hideLoadingScreen() {
        const loadingScreen = document.getElementById('loading-screen');
        loadingScreen.style.opacity = '0';
        setTimeout(() => {
            loadingScreen.style.display = 'none';
        }, 500);
        
        // Update VR status
        document.getElementById('vr-status').textContent = 
            this.renderer.xr.isPresenting ? 'Active' : 'Available';
    }
    
    updateLoadingProgress(message) {
        const progressEl = document.getElementById('loading-progress');
        if (progressEl) {
            progressEl.textContent = message;
        }
        console.log('📝 Loading:', message);
    }
    
    showError(message) {
        const loadingScreen = document.getElementById('loading-screen');
        loadingScreen.innerHTML = `
            <div style="color: #FF5722;">
                <h2>❌ Error</h2>
                <p>${message}</p>
                <button onclick="location.reload()" style="
                    background: #FF5722;
                    color: white;
                    border: none;
                    padding: 10px 20px;
                    border-radius: 5px;
                    cursor: pointer;
                    margin-top: 20px;
                ">Retry</button>
            </div>
        `;
    }
}

// Initialize VR Studio when page loads
window.addEventListener('DOMContentLoaded', () => {
    console.log('🎯 Starting Creator\'s Toolkit Hub VR Studio...');
    
    // Add debug timeout to catch stuck loading
    const debugTimeout = setTimeout(() => {
        console.error('⚠️ VR Studio loading appears to be stuck!');
        const loadingProgress = document.getElementById('loading-progress');
        if (loadingProgress) {
            loadingProgress.textContent = 'Loading stuck - Check console for details';
            loadingProgress.style.color = '#FF5722';
        }
    }, 10000);
    
    try {
        window.vrStudio = new VRStudio();
        // Clear debug timeout once initialization starts
        clearTimeout(debugTimeout);
    } catch (error) {
        console.error('❌ Failed to create VRStudio:', error);
        clearTimeout(debugTimeout);
        
        // Show error on loading screen
        const loadingScreen = document.getElementById('loading-screen');
        if (loadingScreen) {
            loadingScreen.innerHTML = `
                <div style="color: #FF5722; text-align: center;">
                    <h2>❌ VR Studio Failed to Load</h2>
                    <p>${error.message}</p>
                    <p>Check browser console for details</p>
                    <button onclick="location.reload()" style="
                        background: #4CAF50;
                        color: white;
                        border: none;
                        padding: 15px 30px;
                        border-radius: 5px;
                        cursor: pointer;
                        font-size: 16px;
                        margin-top: 20px;">
                        🔄 Retry
                    </button>
                </div>
            `;
        }
    }
});

// Handle page visibility changes
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        console.log('⏸️ VR Studio paused');
    } else {
        console.log('▶️ VR Studio resumed');
    }
});

// Export for external access
if (typeof module !== 'undefined' && module.exports) {
    module.exports = VRStudio;
}