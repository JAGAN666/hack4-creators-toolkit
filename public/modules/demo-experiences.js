/**
 * Demo Experiences
 * Pre-built immersive experiences that showcase the VR Studio capabilities
 */

class DemoExperiences {
    constructor(scene, camera, renderer, sceneManager, particleEffects, audioEngine, creativeTools) {
        this.scene = scene;
        this.camera = camera;
        this.renderer = renderer;
        this.sceneManager = sceneManager;
        this.particleEffects = particleEffects;
        this.audioEngine = audioEngine;
        this.creativeTools = creativeTools;
        
        // Experience registry
        this.experiences = new Map();
        this.activeExperience = null;
        
        // Experience state
        this.isRunning = false;
        this.currentStep = 0;
        this.experienceTimer = 0;
        
        this.init();
    }
    
    init() {
        console.log('🎭 Initializing Demo Experiences...');
        
        this.registerExperiences();
        
        console.log(`✅ Registered ${this.experiences.size} demo experiences`);
    }
    
    registerExperiences() {
        // 1. Welcome Tour - Introduction to VR Studio
        this.experiences.set('welcome-tour', {
            name: 'Welcome to VR Studio',
            description: 'A guided tour of all features and capabilities',
            duration: 180000, // 3 minutes
            steps: [
                { time: 0, action: 'showWelcome' },
                { time: 5000, action: 'demonstrateScenes' },
                { time: 30000, action: 'showcaseParticles' },
                { time: 60000, action: 'demonstrateTools' },
                { time: 120000, action: 'showXRFeatures' },
                { time: 150000, action: 'finalShowcase' }
            ]
        });
        
        // 2. Magical Forest - Fantasy experience
        this.experiences.set('magical-forest', {
            name: 'Enchanted Forest Adventure',
            description: 'Explore a magical forest with interactive creatures and spells',
            duration: 300000, // 5 minutes
            steps: [
                { time: 0, action: 'enterForest' },
                { time: 10000, action: 'summonFireflies' },
                { time: 30000, action: 'castMagicSpells' },
                { time: 60000, action: 'meetForestCreatures' },
                { time: 120000, action: 'changeSeasons' },
                { time: 180000, action: 'createPortal' },
                { time: 240000, action: 'forestFinale' }
            ]
        });
        
        // 3. Space Station - Sci-fi experience
        this.experiences.set('space-station', {
            name: 'Deep Space Exploration',
            description: 'Navigate a futuristic space station and explore the cosmos',
            duration: 240000, // 4 minutes
            steps: [
                { time: 0, action: 'dockAtStation' },
                { time: 15000, action: 'exploreStation' },
                { time: 45000, action: 'viewPlanet' },
                { time: 90000, action: 'asteroidField' },
                { time: 150000, action: 'nebulaTour' },
                { time: 200000, action: 'returnToEarth' }
            ]
        });
        
        // 4. Creative Workshop - Tool demonstration
        this.experiences.set('creative-workshop', {
            name: 'Creative Tools Masterclass',
            description: 'Learn 3D modeling, sculpting, and painting in VR',
            duration: 360000, // 6 minutes
            steps: [
                { time: 0, action: 'setupWorkspace' },
                { time: 20000, action: 'modelingDemo' },
                { time: 80000, action: 'sculptingDemo' },
                { time: 140000, action: 'paintingDemo' },
                { time: 200000, action: 'animationDemo' },
                { time: 260000, action: 'materialDemo' },
                { time: 320000, action: 'exportShowcase' }
            ]
        });
        
        // 5. Weather Showcase - Environmental effects
        this.experiences.set('weather-showcase', {
            name: 'Dynamic Weather System',
            description: 'Experience all weather conditions and environmental effects',
            duration: 200000, // 3.5 minutes
            steps: [
                { time: 0, action: 'clearDay' },
                { time: 20000, action: 'gentleRain' },
                { time: 50000, action: 'thunderstorm' },
                { time: 90000, action: 'snowfall' },
                { time: 130000, action: 'foggyMorning' },
                { time: 170000, action: 'sunset' }
            ]
        });
        
        // 6. Particle Playground - Effects showcase
        this.experiences.set('particle-playground', {
            name: 'Particle Effects Spectacular',
            description: 'Stunning visual effects and particle systems demonstration',
            duration: 180000, // 3 minutes
            steps: [
                { time: 0, action: 'particleIntro' },
                { time: 20000, action: 'fireAndSmoke' },
                { time: 50000, action: 'magicalEffects' },
                { time: 90000, action: 'explosionsDemo' },
                { time: 120000, action: 'weatherParticles' },
                { time: 150000, action: 'particleFinale' }
            ]
        });
    }
    
    // === EXPERIENCE CONTROL ===
    
    startExperience(experienceName) {
        const experience = this.experiences.get(experienceName);
        if (!experience) {
            console.error(`Experience '${experienceName}' not found`);
            return false;
        }
        
        if (this.isRunning) {
            this.stopCurrentExperience();
        }
        
        console.log(`🎬 Starting experience: ${experience.name}`);
        
        this.activeExperience = experience;
        this.isRunning = true;
        this.currentStep = 0;
        this.experienceTimer = 0;
        
        // Execute first step immediately
        this.executeStep(experience.steps[0]);
        
        return true;
    }
    
    stopCurrentExperience() {
        if (!this.isRunning || !this.activeExperience) return;
        
        console.log(`⏹️ Stopping experience: ${this.activeExperience.name}`);
        
        this.isRunning = false;
        this.activeExperience = null;
        this.currentStep = 0;
        this.experienceTimer = 0;
        
        // Clean up any ongoing effects
        this.cleanup();
    }
    
    pauseExperience() {
        if (this.isRunning) {
            this.isRunning = false;
            console.log('⏸️ Experience paused');
        }
    }
    
    resumeExperience() {
        if (this.activeExperience && !this.isRunning) {
            this.isRunning = true;
            console.log('▶️ Experience resumed');
        }
    }
    
    // === EXPERIENCE ACTIONS ===
    
    // Welcome Tour Actions
    showWelcome() {
        console.log('👋 Welcome to VR Studio!');
        
        // Create welcome text in 3D space
        this.create3DText('Welcome to VR Studio!', new THREE.Vector3(0, 3, -5), 0x00ffff);
        this.create3DText('The Ultimate AR/VR Creation Platform', new THREE.Vector3(0, 2, -5), 0xffffff, 0.5);
        
        // Celebratory particles
        this.particleEffects.createParticleSystem('energy-burst', new THREE.Vector3(0, 2, -3));
        
        // Welcome audio
        this.playNarration('welcome-intro');
    }
    
    demonstrateScenes() {
        console.log('🌍 Demonstrating scene switching...');
        
        this.create3DText('Multiple Immersive Environments', new THREE.Vector3(0, 3, -5), 0x00ff00);
        
        // Quick scene preview
        setTimeout(() => this.sceneManager.switchScene('forest'), 2000);
        setTimeout(() => this.sceneManager.switchScene('space'), 8000);
        setTimeout(() => this.sceneManager.switchScene('city'), 14000);
        setTimeout(() => this.sceneManager.switchScene('underwater'), 20000);
    }
    
    showcaseParticles() {
        console.log('✨ Showcasing particle effects...');
        
        this.create3DText('Advanced Particle Systems', new THREE.Vector3(0, 3, -5), 0xff6b35);
        
        // Create various particle effects around the user
        const effects = [
            { pos: new THREE.Vector3(-3, 1, -2), type: 'fire' },
            { pos: new THREE.Vector3(3, 1, -2), type: 'energy-burst' },
            { pos: new THREE.Vector3(0, 1, -4), type: 'sparks' },
            { pos: new THREE.Vector3(-2, 2, -3), type: 'dust' }
        ];
        
        effects.forEach((effect, index) => {
            setTimeout(() => {
                this.particleEffects.createParticleSystem(effect.type, effect.pos);
            }, index * 3000);
        });
    }
    
    demonstrateTools() {
        console.log('🛠️ Demonstrating creative tools...');
        
        this.create3DText('Professional Creation Tools', new THREE.Vector3(0, 3, -5), 0xf7931e);
        
        // Demonstrate object creation
        setTimeout(() => {
            const cube = this.creativeTools.createPrimitive('cube', new THREE.Vector3(-2, 1, -3));
            if (cube) cube.material.color.setHex(0xff4444);
        }, 2000);
        
        setTimeout(() => {
            const sphere = this.creativeTools.createPrimitive('sphere', new THREE.Vector3(0, 1, -3));
            if (sphere) sphere.material.color.setHex(0x44ff44);
        }, 4000);
        
        setTimeout(() => {
            const cylinder = this.creativeTools.createPrimitive('cylinder', new THREE.Vector3(2, 1, -3));
            if (cylinder) cylinder.material.color.setHex(0x4444ff);
        }, 6000);
    }
    
    showXRFeatures() {
        console.log('🥽 Showcasing XR features...');
        
        this.create3DText('VR & AR Ready', new THREE.Vector3(0, 3, -5), 0x26d0ce);
        this.create3DText('Hand Tracking • Room Scale • Immersive Controls', new THREE.Vector3(0, 2.2, -5), 0xffffff, 0.4);
        
        // Create VR controller models for demonstration
        this.createVRControllerDemo();
    }
    
    finalShowcase() {
        console.log('🎆 Final showcase...');
        
        this.create3DText('Thank You for Exploring VR Studio!', new THREE.Vector3(0, 3, -5), 0xffd23f);
        
        // Grand finale with multiple effects
        this.particleEffects.createExplosion(new THREE.Vector3(0, 2, -3), 2);
        
        setTimeout(() => {
            this.particleEffects.createParticleSystem('energy-burst', new THREE.Vector3(-3, 2, -2));
            this.particleEffects.createParticleSystem('energy-burst', new THREE.Vector3(3, 2, -2));
        }, 1000);
        
        // Portal effect
        setTimeout(() => {
            if (this.particleEffects.magicEffects.has('portal')) {
                this.particleEffects.magicEffects.get('portal').create(new THREE.Vector3(0, 1, -4), 1.5);
            }
        }, 2000);
    }
    
    // Magical Forest Actions
    enterForest() {
        console.log('🌲 Entering enchanted forest...');
        
        this.sceneManager.switchScene('forest');
        this.audioEngine?.setEnvironment('forest');
        
        this.create3DText('Welcome to the Enchanted Forest', new THREE.Vector3(0, 3, -5), 0x4CAF50);
        
        // Mystical entrance particles
        this.particleEffects.createParticleSystem('dust', new THREE.Vector3(0, 0, 0), {
            emissionRate: 50,
            color: {
                start: new THREE.Color(0.6, 1.0, 0.8),
                end: new THREE.Color(0.2, 0.8, 0.4)
            }
        });
    }
    
    summonFireflies() {
        console.log('✨ Summoning magical fireflies...');
        
        // Create multiple firefly swarms
        for (let i = 0; i < 8; i++) {
            setTimeout(() => {
                const position = new THREE.Vector3(
                    (Math.random() - 0.5) * 20,
                    1 + Math.random() * 3,
                    (Math.random() - 0.5) * 20
                );
                
                this.createFireflySwarm(position);
            }, i * 500);
        }
    }
    
    castMagicSpells() {
        console.log('🪄 Casting magical spells...');
        
        this.create3DText('Ancient Magic Awakens...', new THREE.Vector3(0, 4, -3), 0x9C27B0);
        
        // Lightning bolts between trees
        setTimeout(() => {
            const start = new THREE.Vector3(-5, 3, -2);
            const end = new THREE.Vector3(5, 3, -8);
            this.particleEffects.createLightningBolt(start, end);
        }, 2000);
        
        // Healing aura around user
        setTimeout(() => {
            if (this.particleEffects.magicEffects.has('healing')) {
                this.particleEffects.magicEffects.get('healing').create(this.camera.position.clone(), 1.5);
            }
        }, 5000);
        
        // Portal summoning
        setTimeout(() => {
            if (this.particleEffects.magicEffects.has('portal')) {
                this.particleEffects.magicEffects.get('portal').create(new THREE.Vector3(3, 0, -6), 2);
            }
        }, 10000);
    }
    
    meetForestCreatures() {
        console.log('🦋 Meeting forest creatures...');
        
        // Create animated butterfly flock
        this.createButterflyFlock(new THREE.Vector3(0, 2, -4), 12);
        
        // Glowing forest spirits
        setTimeout(() => {
            this.createForestSpirits();
        }, 3000);
    }
    
    changeSeasons() {
        console.log('🍂 Changing seasons...');
        
        this.create3DText('The Seasons Turn...', new THREE.Vector3(0, 4, -3), 0xFF9800);
        
        // Autumn leaves
        this.particleEffects.createParticleSystem('dust', new THREE.Vector3(0, 8, 0), {
            emissionArea: { type: 'box', size: new THREE.Vector3(40, 5, 40) },
            color: {
                start: new THREE.Color(1, 0.6, 0.2),
                end: new THREE.Color(0.8, 0.3, 0.1)
            },
            velocity: {
                base: new THREE.Vector3(0, -1, 0),
                spread: new THREE.Vector3(2, 0.5, 2)
            }
        });
        
        // Then winter snow
        setTimeout(() => {
            this.particleEffects.setWeather('snow', 0.7);
        }, 10000);
        
        // Finally spring rain
        setTimeout(() => {
            this.particleEffects.setWeather('rain', 0.4);
        }, 20000);
    }
    
    createPortal() {
        console.log('🌀 Creating mystical portal...');
        
        this.create3DText('A Portal Opens...', new THREE.Vector3(0, 4, -3), 0x00BCD4);
        
        if (this.particleEffects.magicEffects.has('portal')) {
            const portal = this.particleEffects.magicEffects.get('portal').create(new THREE.Vector3(0, 0, -8), 3);
            
            // Portal destination preview
            setTimeout(() => {
                this.create3DText('Space Station Ahead', new THREE.Vector3(0, 3, -8), 0x2196F3, 0.6);
            }, 2000);
        }
    }
    
    forestFinale() {
        console.log('🎭 Forest finale...');
        
        this.create3DText('The Forest Remembers You...', new THREE.Vector3(0, 4, -3), 0x8BC34A);
        
        // Epic finale with all effects
        this.particleEffects.createExplosion(new THREE.Vector3(0, 5, -5), 1.5, 'energy');
        
        // Rainbow of magical effects
        const colors = [0xff0000, 0xff8000, 0xffff00, 0x00ff00, 0x0000ff, 0x8000ff];
        colors.forEach((color, index) => {
            setTimeout(() => {
                const angle = (index / colors.length) * Math.PI * 2;
                const position = new THREE.Vector3(
                    Math.cos(angle) * 4,
                    2,
                    Math.sin(angle) * 4 - 5
                );
                
                this.particleEffects.createParticleSystem('energy-burst', position, {
                    color: { start: new THREE.Color(color), end: new THREE.Color(color * 0.5) }
                });
            }, index * 300);
        });
    }
    
    // Space Station Actions
    dockAtStation() {
        console.log('🚀 Docking at space station...');
        
        this.sceneManager.switchScene('space');
        this.audioEngine?.setEnvironment('space');
        
        this.create3DText('Deep Space Station Omega', new THREE.Vector3(0, 3, -5), 0x64B5F6);
        
        // Docking particles
        this.particleEffects.createParticleSystem('sparks', new THREE.Vector3(0, 0, -10), {
            emissionDuration: 3,
            color: {
                start: new THREE.Color(0, 0.8, 1),
                end: new THREE.Color(1, 1, 1)
            }
        });
    }
    
    // === UTILITY METHODS ===
    
    create3DText(text, position, color = 0xffffff, scale = 1.0) {
        // Create a simple text representation using geometry
        const textGeometry = new THREE.PlaneGeometry(text.length * 0.5 * scale, 0.8 * scale);
        
        // Create canvas texture for text
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = 512;
        canvas.height = 128;
        
        // Clear and style canvas
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, 512, 128);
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
        textMesh.position.copy(position);
        textMesh.lookAt(this.camera.position);
        
        this.scene.add(textMesh);
        
        // Auto-remove after 10 seconds
        setTimeout(() => {
            this.scene.remove(textMesh);
            texture.dispose();
            material.dispose();
            textGeometry.dispose();
        }, 10000);
        
        return textMesh;
    }
    
    createFireflySwarm(center, count = 6) {
        const fireflies = [];
        
        for (let i = 0; i < count; i++) {
            const fireflyGeometry = new THREE.SphereGeometry(0.03, 8, 8);
            const fireflyMaterial = new THREE.MeshBasicMaterial({
                color: 0xffff88,
                transparent: true,
                opacity: 0.8
            });
            
            const firefly = new THREE.Mesh(fireflyGeometry, fireflyMaterial);
            firefly.position.copy(center);
            firefly.position.add(new THREE.Vector3(
                (Math.random() - 0.5) * 4,
                (Math.random() - 0.5) * 2,
                (Math.random() - 0.5) * 4
            ));
            
            // Glowing effect
            const glowGeometry = new THREE.SphereGeometry(0.1, 8, 8);
            const glowMaterial = new THREE.MeshBasicMaterial({
                color: 0xffff88,
                transparent: true,
                opacity: 0.3
            });
            
            const glow = new THREE.Mesh(glowGeometry, glowMaterial);
            firefly.add(glow);
            
            this.scene.add(firefly);
            fireflies.push(firefly);
            
            // Animate firefly
            this.animateFirefly(firefly, center, i);
        }
        
        return fireflies;
    }
    
    animateFirefly(firefly, center, index) {
        const baseTime = performance.now() * 0.001 + index;
        
        const animate = () => {
            const time = performance.now() * 0.001;
            
            // Floating motion
            firefly.position.x = center.x + Math.sin(time * 0.5 + index) * 2;
            firefly.position.y = center.y + Math.cos(time * 0.7 + index) * 1;
            firefly.position.z = center.z + Math.sin(time * 0.3 + index) * 2;
            
            // Blinking
            const blink = Math.sin(time * 3 + index * 0.7) * 0.5 + 0.5;
            firefly.material.opacity = 0.4 + blink * 0.4;
            
            requestAnimationFrame(animate);
        };
        
        animate();
    }
    
    createButterflyFlock(center, count = 8) {
        for (let i = 0; i < count; i++) {
            setTimeout(() => {
                const butterfly = this.createButterfly();
                butterfly.position.copy(center);
                butterfly.position.add(new THREE.Vector3(
                    (Math.random() - 0.5) * 6,
                    Math.random() * 2,
                    (Math.random() - 0.5) * 6
                ));
                
                this.scene.add(butterfly);
                this.animateButterfly(butterfly, center);
            }, i * 200);
        }
    }
    
    createButterfly() {
        const butterfly = new THREE.Group();
        
        // Wings
        const wingGeometry = new THREE.PlaneGeometry(0.3, 0.2);
        const wingMaterial = new THREE.MeshLambertMaterial({
            color: new THREE.Color().setHSL(Math.random(), 0.8, 0.6),
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.8
        });
        
        const leftWing = new THREE.Mesh(wingGeometry, wingMaterial);
        const rightWing = new THREE.Mesh(wingGeometry, wingMaterial);
        
        leftWing.position.x = -0.15;
        rightWing.position.x = 0.15;
        
        butterfly.add(leftWing, rightWing);
        butterfly.userData.leftWing = leftWing;
        butterfly.userData.rightWing = rightWing;
        
        return butterfly;
    }
    
    animateButterfly(butterfly, center) {
        const speed = 0.3 + Math.random() * 0.4;
        let targetPosition = center.clone();
        
        const animate = () => {
            const time = performance.now() * 0.001;
            
            // Wing flapping
            const flapAngle = Math.sin(time * 15) * 0.5;
            butterfly.userData.leftWing.rotation.z = flapAngle;
            butterfly.userData.rightWing.rotation.z = -flapAngle;
            
            // Flight path
            butterfly.position.lerp(targetPosition, 0.02);
            
            // Change target occasionally
            if (Math.random() < 0.01) {
                targetPosition = center.clone().add(new THREE.Vector3(
                    (Math.random() - 0.5) * 10,
                    Math.random() * 4,
                    (Math.random() - 0.5) * 10
                ));
            }
            
            requestAnimationFrame(animate);
        };
        
        animate();
    }
    
    createForestSpirits() {
        for (let i = 0; i < 5; i++) {
            setTimeout(() => {
                const spirit = this.createSpirit();
                const position = new THREE.Vector3(
                    (Math.random() - 0.5) * 15,
                    1 + Math.random() * 3,
                    (Math.random() - 0.5) * 15
                );
                
                spirit.position.copy(position);
                this.scene.add(spirit);
                this.animateSpirit(spirit);
            }, i * 1000);
        }
    }
    
    createSpirit() {
        const spirit = new THREE.Group();
        
        // Core light
        const coreGeometry = new THREE.SphereGeometry(0.1, 8, 8);
        const coreMaterial = new THREE.MeshBasicMaterial({
            color: 0x88ffcc,
            transparent: true,
            opacity: 0.9
        });
        
        const core = new THREE.Mesh(coreGeometry, coreMaterial);
        spirit.add(core);
        
        // Aura
        const auraGeometry = new THREE.SphereGeometry(0.3, 12, 12);
        const auraMaterial = new THREE.MeshBasicMaterial({
            color: 0x88ffcc,
            transparent: true,
            opacity: 0.2
        });
        
        const aura = new THREE.Mesh(auraGeometry, auraMaterial);
        spirit.add(aura);
        
        spirit.userData.core = core;
        spirit.userData.aura = aura;
        
        return spirit;
    }
    
    animateSpirit(spirit) {
        const basePosition = spirit.position.clone();
        
        const animate = () => {
            const time = performance.now() * 0.001;
            
            // Floating motion
            spirit.position.y = basePosition.y + Math.sin(time * 2) * 0.5;
            
            // Gentle swaying
            spirit.position.x = basePosition.x + Math.sin(time * 0.8) * 0.3;
            spirit.position.z = basePosition.z + Math.cos(time * 0.6) * 0.3;
            
            // Pulsing glow
            const pulse = Math.sin(time * 3) * 0.3 + 0.7;
            spirit.userData.core.material.opacity = pulse;
            spirit.userData.aura.material.opacity = pulse * 0.2;
            
            requestAnimationFrame(animate);
        };
        
        animate();
    }
    
    createVRControllerDemo() {
        // Create mock VR controllers for demonstration
        const controllerGeometry = new THREE.CapsuleGeometry(0.05, 0.3, 4, 8);
        const controllerMaterial = new THREE.MeshLambertMaterial({ color: 0x333333 });
        
        const leftController = new THREE.Mesh(controllerGeometry, controllerMaterial);
        leftController.position.set(-1, 1.2, -2);
        leftController.rotation.x = Math.PI / 4;
        
        const rightController = new THREE.Mesh(controllerGeometry, controllerMaterial);
        rightController.position.set(1, 1.2, -2);
        rightController.rotation.x = Math.PI / 4;
        
        this.scene.add(leftController, rightController);
        
        // Animate controllers
        const animateControllers = () => {
            const time = performance.now() * 0.001;
            
            leftController.rotation.z = Math.sin(time * 2) * 0.3;
            rightController.rotation.z = Math.sin(time * 2 + Math.PI) * 0.3;
            
            requestAnimationFrame(animateControllers);
        };
        
        animateControllers();
        
        // Clean up after demo
        setTimeout(() => {
            this.scene.remove(leftController, rightController);
        }, 20000);
    }
    
    playNarration(audioId) {
        // Play narration audio if available
        if (this.audioEngine) {
            console.log(`🔊 Playing narration: ${audioId}`);
        }
    }
    
    cleanup() {
        // Clean up any demo-specific objects
        console.log('🧹 Cleaning up demo experience');
    }
    
    // === UPDATE LOOP ===
    
    update() {
        if (!this.isRunning || !this.activeExperience) return;
        
        this.experienceTimer += 16.67; // Assume 60fps
        
        // Check for next step
        const experience = this.activeExperience;
        if (this.currentStep < experience.steps.length - 1) {
            const nextStep = experience.steps[this.currentStep + 1];
            
            if (this.experienceTimer >= nextStep.time) {
                this.currentStep++;
                this.executeStep(nextStep);
            }
        }
        
        // End experience if time exceeded
        if (this.experienceTimer >= experience.duration) {
            this.stopCurrentExperience();
        }
    }
    
    executeStep(step) {
        if (typeof this[step.action] === 'function') {
            this[step.action]();
        } else {
            console.warn(`Experience action not found: ${step.action}`);
        }
    }
    
    // === UTILITY ===
    
    getExperienceList() {
        return Array.from(this.experiences.entries()).map(([id, exp]) => ({
            id,
            name: exp.name,
            description: exp.description,
            duration: exp.duration
        }));
    }
    
    getCurrentExperience() {
        return this.activeExperience ? {
            name: this.activeExperience.name,
            progress: this.experienceTimer / this.activeExperience.duration,
            step: this.currentStep + 1,
            totalSteps: this.activeExperience.steps.length
        } : null;
    }
}

// Export for use in main application
if (typeof module !== 'undefined' && module.exports) {
    module.exports = DemoExperiences;
} else if (typeof window !== 'undefined') {
    window.DemoExperiences = DemoExperiences;
}