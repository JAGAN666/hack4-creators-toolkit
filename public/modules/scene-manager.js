/**
 * Scene Manager Module
 * Handles multiple immersive scenes with smooth transitions
 */

class SceneManager {
    constructor(scene, camera, renderer, world) {
        this.mainScene = scene;
        this.camera = camera;
        this.renderer = renderer;
        this.world = world;
        
        this.scenes = new Map();
        this.currentSceneName = null;
        this.isTransitioning = false;
        
        // Transition effects
        this.transitionDuration = 2000; // 2 seconds
        this.fadeOverlay = null;
        
        this.init();
    }
    
    init() {
        this.createFadeOverlay();
        this.registerAllScenes();
        console.log('✅ Scene manager initialized');
    }
    
    createFadeOverlay() {
        // Create full-screen overlay for transitions
        this.fadeOverlay = document.createElement('div');
        this.fadeOverlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: black;
            opacity: 0;
            z-index: 9999;
            pointer-events: none;
            transition: opacity 1s ease-in-out;
        `;
        document.body.appendChild(this.fadeOverlay);
    }
    
    registerAllScenes() {
        // Register all available scenes
        this.scenes.set('forest', {
            name: 'Mystical Forest',
            description: 'A magical woodland with ancient trees and floating particles',
            creator: () => this.createForestScene(),
            ambientSound: 'forest-ambient.ogg',
            skyColor: 0x87CEEB,
            fogColor: 0x87CEEB,
            fogNear: 10,
            fogFar: 100
        });
        
        this.scenes.set('space', {
            name: 'Deep Space Station',
            description: 'A futuristic space station orbiting a distant planet',
            creator: () => this.createSpaceScene(),
            ambientSound: 'space-ambient.ogg',
            skyColor: 0x000008,
            fogColor: null, // No fog in space
            fogNear: 0,
            fogFar: 0
        });
        
        this.scenes.set('city', {
            name: 'Cyberpunk Metropolis',
            description: 'A neon-lit futuristic city with towering skyscrapers',
            creator: () => this.createCityScene(),
            ambientSound: 'city-ambient.ogg',
            skyColor: 0x2a0845,
            fogColor: 0x662d91,
            fogNear: 50,
            fogFar: 200
        });
        
        this.scenes.set('underwater', {
            name: 'Ocean Depths',
            description: 'An underwater world with coral reefs and sea creatures',
            creator: () => this.createUnderwaterScene(),
            ambientSound: 'underwater-ambient.ogg',
            skyColor: 0x006994,
            fogColor: 0x1e6091,
            fogNear: 20,
            fogFar: 80
        });
        
        this.scenes.set('studio', {
            name: 'Creative Studio',
            description: 'A professional workspace for 3D modeling and creation',
            creator: () => this.createStudioScene(),
            ambientSound: null,
            skyColor: 0x333333,
            fogColor: null,
            fogNear: 0,
            fogFar: 0
        });
        
        console.log(`✅ Registered ${this.scenes.size} scenes`);
    }
    
    async switchScene(sceneName) {
        if (this.isTransitioning) {
            console.warn('Scene transition already in progress');
            return;
        }
        
        if (!this.scenes.has(sceneName)) {
            console.error(`Scene '${sceneName}' not found`);
            return;
        }
        
        if (this.currentSceneName === sceneName) {
            console.log(`Already in scene '${sceneName}'`);
            return;
        }
        
        console.log(`🎬 Starting transition to scene: ${sceneName}`);
        this.isTransitioning = true;
        
        // Start fade out
        await this.fadeOut();
        
        // Clear current scene
        this.clearScene();
        
        // Load new scene
        const sceneData = this.scenes.get(sceneName);
        await sceneData.creator();
        
        // Update environment
        this.updateEnvironment(sceneData);
        
        // Update UI
        this.updateUI(sceneData);
        
        this.currentSceneName = sceneName;
        
        // Fade back in
        await this.fadeIn();
        
        this.isTransitioning = false;
        console.log(`✅ Successfully switched to scene: ${sceneName}`);
    }
    
    fadeOut() {
        return new Promise(resolve => {
            this.fadeOverlay.style.opacity = '1';
            setTimeout(resolve, 1000);
        });
    }
    
    fadeIn() {
        return new Promise(resolve => {
            setTimeout(() => {
                this.fadeOverlay.style.opacity = '0';
                setTimeout(resolve, 1000);
            }, 100);
        });
    }
    
    clearScene() {
        // Remove all objects from scene except camera and UI elements
        const objectsToRemove = [];
        this.mainScene.traverse((child) => {
            if (child !== this.camera && child.type !== 'Camera') {
                objectsToRemove.push(child);
            }
        });
        
        objectsToRemove.forEach(obj => {
            this.mainScene.remove(obj);
            
            // Clean up geometry and materials
            if (obj.geometry) obj.geometry.dispose();
            if (obj.material) {
                if (Array.isArray(obj.material)) {
                    obj.material.forEach(mat => mat.dispose());
                } else {
                    obj.material.dispose();
                }
            }
        });
        
        // Clear physics bodies if world exists
        if (this.world) {
            this.world.bodies.forEach(body => {
                this.world.removeBody(body);
            });
        }
    }
    
    updateEnvironment(sceneData) {
        // Update background
        if (sceneData.skyColor !== null) {
            this.mainScene.background = new THREE.Color(sceneData.skyColor);
        }
        
        // Update fog
        if (sceneData.fogColor !== null) {
            this.mainScene.fog = new THREE.Fog(sceneData.fogColor, sceneData.fogNear, sceneData.fogFar);
        } else {
            this.mainScene.fog = null;
        }
    }
    
    updateUI(sceneData) {
        // Update scene name in UI
        const currentSceneElement = document.getElementById('current-scene');
        if (currentSceneElement) {
            currentSceneElement.textContent = sceneData.name;
        }
        
        // Update active scene button
        document.querySelectorAll('.scene-button').forEach(btn => btn.classList.remove('active'));
        const activeButton = document.getElementById(`scene-${this.currentSceneName}`);
        if (activeButton) {
            activeButton.classList.add('active');
        }
    }
    
    // === SCENE CREATION METHODS ===
    
    async createForestScene() {
        console.log('🌲 Creating mystical forest scene...');
        
        // Enhanced lighting for forest
        this.createForestLighting();
        
        // Terrain
        await this.createForestTerrain();
        
        // Vegetation
        await this.createForestVegetation();
        
        // Atmospheric effects
        await this.createForestAtmosphere();
        
        // Wildlife (animated elements)
        await this.createForestWildlife();
    }
    
    createForestLighting() {
        // Warm ambient light
        const ambientLight = new THREE.AmbientLight(0x404040, 0.3);
        this.mainScene.add(ambientLight);
        
        // Dappled sunlight through trees
        const sunLight = new THREE.DirectionalLight(0xfff8dc, 1.0);
        sunLight.position.set(30, 40, 20);
        sunLight.castShadow = true;
        sunLight.shadow.mapSize.setScalar(2048);
        sunLight.shadow.camera.near = 0.5;
        sunLight.shadow.camera.far = 100;
        sunLight.shadow.camera.left = sunLight.shadow.camera.bottom = -30;
        sunLight.shadow.camera.right = sunLight.shadow.camera.top = 30;
        this.mainScene.add(sunLight);
        
        // Atmospheric rim light
        const rimLight = new THREE.DirectionalLight(0x87ceeb, 0.2);
        rimLight.position.set(-20, 20, -20);
        this.mainScene.add(rimLight);
    }
    
    async createForestTerrain() {
        // Organic ground with height variation
        const groundGeometry = new THREE.PlaneGeometry(200, 200, 100, 100);
        const positions = groundGeometry.attributes.position;
        
        // Create natural terrain variation
        for (let i = 0; i < positions.count; i++) {
            const x = positions.getX(i);
            const z = positions.getZ(i);
            
            // Multiple octaves of noise
            let height = 0;
            height += Math.sin(x * 0.01) * Math.cos(z * 0.01) * 2;
            height += Math.sin(x * 0.02) * Math.cos(z * 0.03) * 1;
            height += Math.sin(x * 0.05) * Math.cos(z * 0.04) * 0.5;
            
            positions.setZ(i, height);
        }
        
        positions.needsUpdate = true;
        groundGeometry.computeVertexNormals();
        
        // Moss-covered ground material
        const groundMaterial = new THREE.MeshLambertMaterial({ 
            color: new THREE.Color(0.2, 0.4, 0.2),
            transparent: false
        });
        
        const ground = new THREE.Mesh(groundGeometry, groundMaterial);
        ground.rotation.x = -Math.PI / 2;
        ground.receiveShadow = true;
        this.mainScene.add(ground);
        
        // Add fallen logs and rocks
        this.addForestDetails();
    }
    
    addForestDetails() {
        // Fallen logs
        for (let i = 0; i < 8; i++) {
            const logGeometry = new THREE.CylinderGeometry(0.3, 0.4, 4 + Math.random() * 2);
            const logMaterial = new THREE.MeshLambertMaterial({ color: 0x4a2c17 });
            const log = new THREE.Mesh(logGeometry, logMaterial);
            
            log.position.set(
                (Math.random() - 0.5) * 160,
                0.3,
                (Math.random() - 0.5) * 160
            );
            log.rotation.z = (Math.random() - 0.5) * Math.PI * 0.3;
            log.rotation.y = Math.random() * Math.PI;
            log.castShadow = true;
            log.receiveShadow = true;
            
            this.mainScene.add(log);
        }
        
        // Moss-covered rocks
        for (let i = 0; i < 15; i++) {
            const rockGeometry = new THREE.SphereGeometry(0.5 + Math.random() * 1, 8, 6);
            const rockMaterial = new THREE.MeshLambertMaterial({ 
                color: new THREE.Color().setHSL(0.3, 0.3, 0.3 + Math.random() * 0.2)
            });
            
            const rock = new THREE.Mesh(rockGeometry, rockMaterial);
            rock.position.set(
                (Math.random() - 0.5) * 180,
                0,
                (Math.random() - 0.5) * 180
            );
            rock.scale.y = 0.6 + Math.random() * 0.4;
            rock.castShadow = true;
            rock.receiveShadow = true;
            
            this.mainScene.add(rock);
        }
    }
    
    async createForestVegetation() {
        // Ancient trees with varied sizes
        const treeCount = 60;
        
        for (let i = 0; i < treeCount; i++) {
            const tree = this.createTree();
            
            // Position trees naturally
            const x = (Math.random() - 0.5) * 180;
            const z = (Math.random() - 0.5) * 180;
            const distance = Math.sqrt(x * x + z * z);
            
            if (distance > 8) { // Don't place too close to center
                tree.position.set(x, 0, z);
                this.mainScene.add(tree);
            }
        }
        
        // Understory plants
        await this.createUnderstory();
    }
    
    createTree() {
        const treeGroup = new THREE.Group();
        
        // Trunk with natural variation
        const trunkHeight = 4 + Math.random() * 4;
        const trunkRadius = 0.3 + Math.random() * 0.3;
        const trunkGeometry = new THREE.CylinderGeometry(
            trunkRadius * 0.8, 
            trunkRadius, 
            trunkHeight, 
            8
        );
        
        // Natural bark texture
        const trunkMaterial = new THREE.MeshLambertMaterial({ 
            color: new THREE.Color().setHSL(0.08, 0.4, 0.15 + Math.random() * 0.1)
        });
        
        const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial);
        trunk.position.y = trunkHeight / 2;
        trunk.castShadow = true;
        trunk.receiveShadow = true;
        treeGroup.add(trunk);
        
        // Multi-layer canopy
        const canopyLayers = 2 + Math.floor(Math.random() * 2);
        
        for (let layer = 0; layer < canopyLayers; layer++) {
            const canopyGeometry = new THREE.SphereGeometry(
                1.5 + Math.random() * 1.5,
                8,
                6
            );
            
            const canopyMaterial = new THREE.MeshLambertMaterial({ 
                color: new THREE.Color().setHSL(
                    0.25 + Math.random() * 0.1,
                    0.6 + Math.random() * 0.2,
                    0.25 + Math.random() * 0.15
                )
            });
            
            const canopy = new THREE.Mesh(canopyGeometry, canopyMaterial);
            canopy.position.y = trunkHeight + layer * 1.5 + Math.random() * 0.5;
            canopy.position.x = (Math.random() - 0.5) * 0.8;
            canopy.position.z = (Math.random() - 0.5) * 0.8;
            canopy.castShadow = true;
            canopy.receiveShadow = true;
            
            treeGroup.add(canopy);
        }
        
        return treeGroup;
    }
    
    async createUnderstory() {
        // Bushes and small plants
        for (let i = 0; i < 100; i++) {
            const bushGeometry = new THREE.SphereGeometry(0.3 + Math.random() * 0.4, 6, 4);
            const bushMaterial = new THREE.MeshLambertMaterial({ 
                color: new THREE.Color().setHSL(0.25, 0.7, 0.3 + Math.random() * 0.2)
            });
            
            const bush = new THREE.Mesh(bushGeometry, bushMaterial);
            bush.position.set(
                (Math.random() - 0.5) * 190,
                bush.geometry.parameters.radius * 0.5,
                (Math.random() - 0.5) * 190
            );
            bush.scale.y = 0.6 + Math.random() * 0.6;
            bush.castShadow = true;
            
            this.mainScene.add(bush);
        }
        
        // Ferns
        for (let i = 0; i < 50; i++) {
            const fernGroup = new THREE.Group();
            
            for (let frond = 0; frond < 5; frond++) {
                const frondGeometry = new THREE.PlaneGeometry(0.3, 1.5);
                const frondMaterial = new THREE.MeshLambertMaterial({ 
                    color: 0x2d5a2d,
                    side: THREE.DoubleSide
                });
                
                const fernFrond = new THREE.Mesh(frondGeometry, frondMaterial);
                fernFrond.rotation.y = (frond / 5) * Math.PI * 2;
                fernFrond.rotation.x = -Math.PI * 0.1;
                fernGroup.add(fernFrond);
            }
            
            fernGroup.position.set(
                (Math.random() - 0.5) * 180,
                0.75,
                (Math.random() - 0.5) * 180
            );
            
            this.mainScene.add(fernGroup);
        }
    }
    
    async createForestAtmosphere() {
        // Floating particles (pollen, dust motes)
        const particleCount = 2000;
        const particles = new THREE.BufferGeometry();
        const positions = new Float32Array(particleCount * 3);
        const colors = new Float32Array(particleCount * 3);
        const sizes = new Float32Array(particleCount);
        
        for (let i = 0; i < particleCount; i++) {
            positions[i * 3] = (Math.random() - 0.5) * 200;
            positions[i * 3 + 1] = Math.random() * 30;
            positions[i * 3 + 2] = (Math.random() - 0.5) * 200;
            
            // Golden particles for sunlight effect
            const color = new THREE.Color();
            if (Math.random() < 0.3) {
                color.setHSL(0.1, 0.8, 0.8); // Golden
            } else {
                color.setHSL(0.15, 0.3, 0.6 + Math.random() * 0.4); // Green/white
            }
            
            colors[i * 3] = color.r;
            colors[i * 3 + 1] = color.g;
            colors[i * 3 + 2] = color.b;
            
            sizes[i] = Math.random() * 0.1 + 0.05;
        }
        
        particles.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        particles.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        particles.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
        
        const particleMaterial = new THREE.PointsMaterial({
            size: 0.1,
            vertexColors: true,
            transparent: true,
            opacity: 0.7,
            blending: THREE.AdditiveBlending,
            sizeAttenuation: true
        });
        
        this.forestParticles = new THREE.Points(particles, particleMaterial);
        this.mainScene.add(this.forestParticles);
        
        // Add gentle swaying animation
        this.forestParticles.userData.animate = (time) => {
            const positions = this.forestParticles.geometry.attributes.position.array;
            for (let i = 0; i < particleCount; i++) {
                const baseY = positions[i * 3 + 1];
                positions[i * 3] += Math.sin(time * 0.001 + i * 0.01) * 0.01;
                positions[i * 3 + 1] = baseY + Math.sin(time * 0.0005 + i * 0.005) * 0.5;
            }
            this.forestParticles.geometry.attributes.position.needsUpdate = true;
        };
    }
    
    async createForestWildlife() {
        // Animated butterflies
        for (let i = 0; i < 10; i++) {
            const butterfly = this.createButterfly();
            butterfly.position.set(
                (Math.random() - 0.5) * 100,
                2 + Math.random() * 8,
                (Math.random() - 0.5) * 100
            );
            this.mainScene.add(butterfly);
        }
        
        // Fireflies for evening atmosphere
        await this.createFireflies();
    }
    
    createButterfly() {
        const butterflyGroup = new THREE.Group();
        
        // Simple butterfly geometry
        const wingGeometry = new THREE.PlaneGeometry(0.2, 0.15);
        const wingMaterial = new THREE.MeshLambertMaterial({
            color: new THREE.Color().setHSL(Math.random(), 0.8, 0.6),
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.8
        });
        
        const leftWing = new THREE.Mesh(wingGeometry, wingMaterial);
        const rightWing = new THREE.Mesh(wingGeometry, wingMaterial);
        
        leftWing.position.x = -0.1;
        rightWing.position.x = 0.1;
        
        butterflyGroup.add(leftWing, rightWing);
        
        // Add animation data
        butterflyGroup.userData.animate = (time) => {
            // Wing flapping
            const flapSpeed = 10;
            const flapAngle = Math.sin(time * 0.001 * flapSpeed) * 0.5;
            leftWing.rotation.z = flapAngle;
            rightWing.rotation.z = -flapAngle;
            
            // Flight path
            butterflyGroup.position.x += Math.sin(time * 0.001 + butterflyGroup.id) * 0.01;
            butterflyGroup.position.y += Math.cos(time * 0.0015 + butterflyGroup.id) * 0.005;
            butterflyGroup.position.z += Math.sin(time * 0.0008 + butterflyGroup.id) * 0.01;
        };
        
        butterflyGroup.id = Math.random();
        
        return butterflyGroup;
    }
    
    async createFireflies() {
        const fireflyCount = 30;
        this.fireflies = [];
        
        for (let i = 0; i < fireflyCount; i++) {
            const fireflyGeometry = new THREE.SphereGeometry(0.02, 6, 6);
            const fireflyMaterial = new THREE.MeshBasicMaterial({
                color: 0xffff99,
                transparent: true,
                opacity: 0.8
            });
            
            const firefly = new THREE.Mesh(fireflyGeometry, fireflyMaterial);
            firefly.position.set(
                (Math.random() - 0.5) * 80,
                1 + Math.random() * 6,
                (Math.random() - 0.5) * 80
            );
            
            // Add glow effect
            const glowGeometry = new THREE.SphereGeometry(0.1, 6, 6);
            const glowMaterial = new THREE.MeshBasicMaterial({
                color: 0xffff99,
                transparent: true,
                opacity: 0.3,
                blending: THREE.AdditiveBlending
            });
            
            const glow = new THREE.Mesh(glowGeometry, glowMaterial);
            firefly.add(glow);
            
            firefly.userData.animate = (time) => {
                // Random blinking
                const brightness = Math.sin(time * 0.003 + i * 0.5) * 0.5 + 0.5;
                firefly.material.opacity = brightness * 0.8;
                glow.material.opacity = brightness * 0.3;
                
                // Gentle floating movement
                firefly.position.x += Math.sin(time * 0.0005 + i) * 0.005;
                firefly.position.y += Math.cos(time * 0.0007 + i) * 0.003;
                firefly.position.z += Math.sin(time * 0.0006 + i) * 0.005;
            };
            
            this.mainScene.add(firefly);
            this.fireflies.push(firefly);
        }
    }
    
    // === SPACE SCENE ===
    
    async createSpaceScene() {
        console.log('🚀 Creating deep space station scene...');
        
        // Space lighting
        this.createSpaceLighting();
        
        // Starfield
        await this.createStarfield();
        
        // Space station
        await this.createSpaceStation();
        
        // Floating asteroids
        await this.createAsteroids();
        
        // Distant planet
        await this.createPlanet();
        
        // Space particles
        await this.createSpaceParticles();
    }
    
    createSpaceLighting() {
        // Minimal ambient light for space
        const ambientLight = new THREE.AmbientLight(0x111144, 0.1);
        this.mainScene.add(ambientLight);
        
        // Bright directional light from nearby star
        const starLight = new THREE.DirectionalLight(0xffffff, 2.0);
        starLight.position.set(100, 50, 50);
        starLight.castShadow = true;
        starLight.shadow.mapSize.setScalar(2048);
        this.mainScene.add(starLight);
        
        // Secondary light from planet reflection
        const planetLight = new THREE.DirectionalLight(0x4488ff, 0.3);
        planetLight.position.set(-50, 0, -50);
        this.mainScene.add(planetLight);
    }
    
    async createStarfield() {
        const starCount = 5000;
        const stars = new THREE.BufferGeometry();
        const positions = new Float32Array(starCount * 3);
        const colors = new Float32Array(starCount * 3);
        
        for (let i = 0; i < starCount; i++) {
            // Distribute stars on sphere
            const radius = 400 + Math.random() * 100;
            const phi = Math.random() * Math.PI * 2;
            const theta = Math.random() * Math.PI;
            
            positions[i * 3] = radius * Math.sin(theta) * Math.cos(phi);
            positions[i * 3 + 1] = radius * Math.cos(theta);
            positions[i * 3 + 2] = radius * Math.sin(theta) * Math.sin(phi);
            
            // Varied star colors
            const temp = Math.random();
            let color;
            if (temp < 0.3) color = new THREE.Color(0.8, 0.8, 1.0); // Blue giants
            else if (temp < 0.6) color = new THREE.Color(1.0, 1.0, 0.9); // Sun-like
            else if (temp < 0.9) color = new THREE.Color(1.0, 0.8, 0.6); // Orange
            else color = new THREE.Color(1.0, 0.6, 0.4); // Red giants
            
            colors[i * 3] = color.r;
            colors[i * 3 + 1] = color.g;
            colors[i * 3 + 2] = color.b;
        }
        
        stars.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        stars.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        
        const starMaterial = new THREE.PointsMaterial({
            size: 1,
            vertexColors: true,
            transparent: true,
            opacity: 0.8
        });
        
        this.starfield = new THREE.Points(stars, starMaterial);
        this.mainScene.add(this.starfield);
    }
    
    // Continue with other scene implementations...
    // [Additional space, city, underwater, and studio scene methods would continue here]
    
    // Animation update method
    update(time) {
        // Update animated objects in current scene
        this.mainScene.traverse((object) => {
            if (object.userData.animate) {
                object.userData.animate(time);
            }
        });
        
        // Scene-specific updates
        if (this.currentSceneName === 'forest' && this.forestParticles) {
            this.forestParticles.userData.animate(time);
        }
        
        if (this.starfield) {
            this.starfield.rotation.y += 0.0001;
        }
    }
    
    // Get scene information
    getSceneInfo(sceneName) {
        return this.scenes.get(sceneName);
    }
    
    getCurrentScene() {
        return this.currentSceneName;
    }
    
    getAllScenes() {
        return Array.from(this.scenes.keys());
    }
}

// Export for use in main application
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SceneManager;
} else if (typeof window !== 'undefined') {
    window.SceneManager = SceneManager;
}