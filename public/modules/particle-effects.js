/**
 * Particle Effects System
 * Advanced particle systems and visual effects for immersive environments
 */

class ParticleEffects {
    constructor(scene, renderer) {
        this.scene = scene;
        this.renderer = renderer;
        
        // Particle systems
        this.particleSystems = new Map();
        this.activeEffects = [];
        
        // Effect templates
        this.effectTemplates = new Map();
        
        // Performance management
        this.maxParticles = 50000;
        this.currentParticleCount = 0;
        
        // GPU compute shaders for advanced effects
        this.computeRenderer = null;
        this.computeTextures = new Map();
        
        // Weather systems
        this.weatherSystem = null;
        this.windVector = new THREE.Vector3(0, 0, 0);
        
        // Magic and fantasy effects
        this.magicEffects = new Map();
        
        this.init();
    }
    
    init() {
        console.log('✨ Initializing Particle Effects System...');
        
        this.setupEffectTemplates();
        this.setupWeatherSystem();
        this.setupMagicEffects();
        
        console.log('✅ Particle Effects System initialized');
    }
    
    // === EFFECT TEMPLATES ===
    
    setupEffectTemplates() {
        // Fire effect
        this.effectTemplates.set('fire', {
            name: 'Fire',
            particleCount: 1000,
            emissionRate: 50,
            lifetime: { min: 1, max: 3 },
            velocity: { 
                base: new THREE.Vector3(0, 2, 0),
                spread: new THREE.Vector3(0.5, 1, 0.5)
            },
            size: { start: 0.2, end: 0.8 },
            color: {
                start: new THREE.Color(1, 0.8, 0),
                middle: new THREE.Color(1, 0.4, 0),
                end: new THREE.Color(0.8, 0.1, 0)
            },
            opacity: { start: 1, end: 0 },
            gravity: new THREE.Vector3(0, -0.5, 0),
            texture: 'fire-particle.png',
            blending: THREE.AdditiveBlending
        });
        
        // Smoke effect
        this.effectTemplates.set('smoke', {
            name: 'Smoke',
            particleCount: 800,
            emissionRate: 30,
            lifetime: { min: 3, max: 6 },
            velocity: {
                base: new THREE.Vector3(0, 1, 0),
                spread: new THREE.Vector3(1, 0.5, 1)
            },
            size: { start: 0.1, end: 1.5 },
            color: {
                start: new THREE.Color(0.3, 0.3, 0.3),
                end: new THREE.Color(0.1, 0.1, 0.1)
            },
            opacity: { start: 0.8, end: 0 },
            gravity: new THREE.Vector3(0, -0.1, 0),
            texture: 'smoke-particle.png',
            blending: THREE.NormalBlending
        });
        
        // Rain effect
        this.effectTemplates.set('rain', {
            name: 'Rain',
            particleCount: 5000,
            emissionRate: 200,
            lifetime: { min: 2, max: 4 },
            velocity: {
                base: new THREE.Vector3(0, -10, 0),
                spread: new THREE.Vector3(0.5, 1, 0.5)
            },
            size: { start: 0.05, end: 0.05 },
            color: {
                start: new THREE.Color(0.8, 0.9, 1),
                end: new THREE.Color(0.6, 0.7, 0.8)
            },
            opacity: { start: 0.7, end: 0.3 },
            gravity: new THREE.Vector3(0, -15, 0),
            texture: 'raindrop.png',
            blending: THREE.NormalBlending
        });
        
        // Snow effect
        this.effectTemplates.set('snow', {
            name: 'Snow',
            particleCount: 2000,
            emissionRate: 80,
            lifetime: { min: 8, max: 12 },
            velocity: {
                base: new THREE.Vector3(0, -0.5, 0),
                spread: new THREE.Vector3(2, 0.5, 2)
            },
            size: { start: 0.1, end: 0.1 },
            color: {
                start: new THREE.Color(1, 1, 1),
                end: new THREE.Color(0.9, 0.9, 0.9)
            },
            opacity: { start: 0.8, end: 0.2 },
            gravity: new THREE.Vector3(0, -0.8, 0),
            texture: 'snowflake.png',
            blending: THREE.NormalBlending
        });
        
        // Sparks effect
        this.effectTemplates.set('sparks', {
            name: 'Sparks',
            particleCount: 500,
            emissionRate: 100,
            lifetime: { min: 0.5, max: 2 },
            velocity: {
                base: new THREE.Vector3(0, 3, 0),
                spread: new THREE.Vector3(3, 2, 3)
            },
            size: { start: 0.05, end: 0.02 },
            color: {
                start: new THREE.Color(1, 1, 0.5),
                end: new THREE.Color(1, 0.3, 0)
            },
            opacity: { start: 1, end: 0 },
            gravity: new THREE.Vector3(0, -8, 0),
            texture: 'spark.png',
            blending: THREE.AdditiveBlending
        });
        
        // Dust motes
        this.effectTemplates.set('dust', {
            name: 'Dust Motes',
            particleCount: 1000,
            emissionRate: 20,
            lifetime: { min: 10, max: 20 },
            velocity: {
                base: new THREE.Vector3(0, 0.1, 0),
                spread: new THREE.Vector3(0.5, 0.3, 0.5)
            },
            size: { start: 0.02, end: 0.03 },
            color: {
                start: new THREE.Color(0.8, 0.7, 0.6),
                end: new THREE.Color(0.6, 0.5, 0.4)
            },
            opacity: { start: 0.3, end: 0.1 },
            gravity: new THREE.Vector3(0, -0.05, 0),
            texture: 'dust.png',
            blending: THREE.NormalBlending
        });
        
        // Energy burst
        this.effectTemplates.set('energy-burst', {
            name: 'Energy Burst',
            particleCount: 200,
            emissionRate: 400,
            emissionDuration: 0.5,
            lifetime: { min: 1, max: 2 },
            velocity: {
                base: new THREE.Vector3(0, 0, 0),
                spread: new THREE.Vector3(5, 5, 5)
            },
            size: { start: 0.1, end: 0.3 },
            color: {
                start: new THREE.Color(0, 1, 1),
                end: new THREE.Color(0, 0.3, 1)
            },
            opacity: { start: 1, end: 0 },
            gravity: new THREE.Vector3(0, 0, 0),
            texture: 'energy.png',
            blending: THREE.AdditiveBlending
        });
        
        console.log(`✅ Loaded ${this.effectTemplates.size} effect templates`);
    }
    
    setupWeatherSystem() {
        this.weatherSystem = {
            currentWeather: 'clear',
            intensity: 0.5,
            windDirection: new THREE.Vector3(1, 0, 0.5).normalize(),
            windSpeed: 1.0,
            temperature: 20, // Celsius
            humidity: 0.5,
            transitionDuration: 5000 // ms
        };
        
        console.log('✅ Weather system initialized');
    }
    
    setupMagicEffects() {
        // Teleportation portal
        this.magicEffects.set('portal', {
            create: (position, size = 2) => this.createPortalEffect(position, size)
        });
        
        // Healing aura
        this.magicEffects.set('healing', {
            create: (position, intensity = 1) => this.createHealingAura(position, intensity)
        });
        
        // Lightning bolt
        this.magicEffects.set('lightning', {
            create: (start, end) => this.createLightningBolt(start, end)
        });
        
        // Force field
        this.magicEffects.set('shield', {
            create: (position, radius = 3) => this.createForceField(position, radius)
        });
        
        console.log('✅ Magic effects setup complete');
    }
    
    // === PARTICLE SYSTEM CREATION ===
    
    createParticleSystem(templateName, position, options = {}) {
        const template = this.effectTemplates.get(templateName);
        if (!template) {
            console.warn(`Unknown effect template: ${templateName}`);
            return null;
        }
        
        // Check particle budget
        if (this.currentParticleCount + template.particleCount > this.maxParticles) {
            console.warn('Particle budget exceeded, reducing particle count');
            template.particleCount = Math.max(0, this.maxParticles - this.currentParticleCount);
        }
        
        const system = new ParticleSystem(template, position, options);
        const systemId = `particles_${Date.now()}_${Math.random()}`;
        
        this.particleSystems.set(systemId, system);
        this.scene.add(system.mesh);
        
        this.currentParticleCount += template.particleCount;
        
        console.log(`✨ Created ${templateName} particle system with ${template.particleCount} particles`);
        return { id: systemId, system };
    }
    
    createWeatherEffect(weatherType, intensity = 0.5, area = 100) {
        console.log(`🌦️ Creating weather effect: ${weatherType} (intensity: ${intensity})`);
        
        switch (weatherType) {
            case 'rain':
                return this.createRainEffect(intensity, area);
            case 'snow':
                return this.createSnowEffect(intensity, area);
            case 'fog':
                return this.createFogEffect(intensity, area);
            case 'storm':
                return this.createStormEffect(intensity, area);
            default:
                console.warn(`Unknown weather type: ${weatherType}`);
                return null;
        }
    }
    
    createRainEffect(intensity, area) {
        const rainCount = Math.floor(intensity * 3000);
        const emissionRate = Math.floor(intensity * 150);
        
        const position = new THREE.Vector3(0, area / 2, 0);
        const options = {
            particleCount: rainCount,
            emissionRate: emissionRate,
            emissionArea: { 
                type: 'box', 
                size: new THREE.Vector3(area, 5, area) 
            }
        };
        
        const rain = this.createParticleSystem('rain', position, options);
        
        // Add rain sound effect and ground splashes
        if (rain) {
            this.addRainSplashes(area, intensity);
            this.updateWindEffect(rain.system);
        }
        
        return rain;
    }
    
    createSnowEffect(intensity, area) {
        const snowCount = Math.floor(intensity * 1500);
        const emissionRate = Math.floor(intensity * 60);
        
        const position = new THREE.Vector3(0, area / 2, 0);
        const options = {
            particleCount: snowCount,
            emissionRate: emissionRate,
            emissionArea: { 
                type: 'box', 
                size: new THREE.Vector3(area, 10, area) 
            }
        };
        
        return this.createParticleSystem('snow', position, options);
    }
    
    createFogEffect(intensity, area) {
        // Create volumetric fog effect
        const fogGeometry = new THREE.PlaneGeometry(area, area, 20, 20);
        const fogMaterial = new THREE.ShaderMaterial({
            uniforms: {
                time: { value: 0 },
                density: { value: intensity },
                color: { value: new THREE.Color(0.8, 0.8, 0.9) }
            },
            vertexShader: `
                uniform float time;
                varying vec2 vUv;
                varying vec3 vPosition;
                
                void main() {
                    vUv = uv;
                    vPosition = position;
                    
                    vec3 pos = position;
                    pos.z += sin(pos.x * 0.1 + time) * 0.5;
                    pos.z += cos(pos.y * 0.1 + time * 0.7) * 0.3;
                    
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
                }
            `,
            fragmentShader: `
                uniform float time;
                uniform float density;
                uniform vec3 color;
                varying vec2 vUv;
                varying vec3 vPosition;
                
                float noise(vec2 p) {
                    return sin(p.x * 10.0) * sin(p.y * 10.0);
                }
                
                void main() {
                    vec2 uv = vUv;
                    
                    float n = noise(uv + time * 0.1) * 0.5 + 0.5;
                    n *= noise(uv * 2.0 + time * 0.05) * 0.5 + 0.5;
                    
                    float alpha = n * density;
                    
                    gl_FragColor = vec4(color, alpha);
                }
            `,
            transparent: true,
            depthWrite: false,
            blending: THREE.NormalBlending
        });
        
        const fog = new THREE.Mesh(fogGeometry, fogMaterial);
        fog.rotation.x = -Math.PI / 2;
        fog.position.y = 1;
        
        // Add animation
        const fogEffect = {
            mesh: fog,
            material: fogMaterial,
            update: () => {
                fogMaterial.uniforms.time.value = performance.now() * 0.001;
            }
        };
        
        this.scene.add(fog);
        this.activeEffects.push(fogEffect);
        
        return fogEffect;
    }
    
    // === MAGIC EFFECTS ===
    
    createPortalEffect(position, size) {
        const portal = new THREE.Group();
        
        // Portal ring
        const ringGeometry = new THREE.RingGeometry(size * 0.8, size, 32);
        const ringMaterial = new THREE.ShaderMaterial({
            uniforms: {
                time: { value: 0 },
                color1: { value: new THREE.Color(0.2, 0.4, 1.0) },
                color2: { value: new THREE.Color(0.8, 0.2, 1.0) }
            },
            vertexShader: `
                varying vec2 vUv;
                void main() {
                    vUv = uv;
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                }
            `,
            fragmentShader: `
                uniform float time;
                uniform vec3 color1;
                uniform vec3 color2;
                varying vec2 vUv;
                
                void main() {
                    vec2 center = vec2(0.5, 0.5);
                    float dist = distance(vUv, center);
                    
                    float ring = smoothstep(0.3, 0.35, dist) - smoothstep(0.45, 0.5, dist);
                    float pulse = sin(time * 3.0 + dist * 10.0) * 0.5 + 0.5;
                    
                    vec3 color = mix(color1, color2, pulse);
                    float alpha = ring * (0.8 + pulse * 0.2);
                    
                    gl_FragColor = vec4(color, alpha);
                }
            `,
            transparent: true,
            blending: THREE.AdditiveBlending
        });
        
        const ring = new THREE.Mesh(ringGeometry, ringMaterial);
        portal.add(ring);
        
        // Portal particles
        const portalParticles = this.createParticleSystem('energy-burst', position, {
            continuous: true,
            emissionRate: 50
        });
        
        if (portalParticles) {
            portal.add(portalParticles.system.mesh);
        }
        
        portal.position.copy(position);
        
        // Animation
        const portalEffect = {
            mesh: portal,
            material: ringMaterial,
            update: () => {
                ringMaterial.uniforms.time.value = performance.now() * 0.001;
                portal.rotation.z += 0.01;
            }
        };
        
        this.scene.add(portal);
        this.activeEffects.push(portalEffect);
        
        return portalEffect;
    }
    
    createHealingAura(position, intensity) {
        const aura = new THREE.Group();
        
        // Healing particles
        const healingParticles = this.createParticleSystem('energy-burst', position, {
            continuous: true,
            emissionRate: 30 * intensity,
            color: {
                start: new THREE.Color(0.2, 1.0, 0.3),
                end: new THREE.Color(0.8, 1.0, 0.9)
            }
        });
        
        if (healingParticles) {
            aura.add(healingParticles.system.mesh);
        }
        
        // Glowing sphere
        const sphereGeometry = new THREE.SphereGeometry(2 * intensity, 16, 16);
        const sphereMaterial = new THREE.ShaderMaterial({
            uniforms: {
                time: { value: 0 },
                intensity: { value: intensity }
            },
            vertexShader: `
                varying vec3 vNormal;
                void main() {
                    vNormal = normalize(normalMatrix * normal);
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                }
            `,
            fragmentShader: `
                uniform float time;
                uniform float intensity;
                varying vec3 vNormal;
                
                void main() {
                    float fresnel = pow(1.0 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 2.0);
                    float pulse = sin(time * 2.0) * 0.3 + 0.7;
                    
                    vec3 color = vec3(0.2, 1.0, 0.4);
                    float alpha = fresnel * intensity * pulse * 0.3;
                    
                    gl_FragColor = vec4(color, alpha);
                }
            `,
            transparent: true,
            blending: THREE.AdditiveBlending
        });
        
        const sphere = new THREE.Mesh(sphereGeometry, sphereMaterial);
        aura.add(sphere);
        
        aura.position.copy(position);
        
        const auraEffect = {
            mesh: aura,
            material: sphereMaterial,
            update: () => {
                sphereMaterial.uniforms.time.value = performance.now() * 0.001;
            }
        };
        
        this.scene.add(aura);
        this.activeEffects.push(auraEffect);
        
        return auraEffect;
    }
    
    createLightningBolt(startPos, endPos) {
        const lightning = new THREE.Group();
        
        // Create jagged lightning path
        const points = this.generateLightningPath(startPos, endPos, 8);
        
        const geometry = new THREE.BufferGeometry().setFromPoints(points);
        const material = new THREE.LineBasicMaterial({
            color: 0xffffff,
            linewidth: 3
        });
        
        const bolt = new THREE.Line(geometry, material);
        lightning.add(bolt);
        
        // Lightning glow
        const glowGeometry = new THREE.BufferGeometry().setFromPoints(points);
        const glowMaterial = new THREE.LineBasicMaterial({
            color: 0x88aaff,
            linewidth: 8,
            transparent: true,
            opacity: 0.5
        });
        
        const glow = new THREE.Line(glowGeometry, glowMaterial);
        lightning.add(glow);
        
        // Sparks at endpoints
        const startSparks = this.createParticleSystem('sparks', startPos, {
            emissionDuration: 0.2,
            emissionRate: 200
        });
        
        const endSparks = this.createParticleSystem('sparks', endPos, {
            emissionDuration: 0.2,
            emissionRate: 200
        });
        
        this.scene.add(lightning);
        
        // Auto-remove after animation
        setTimeout(() => {
            this.scene.remove(lightning);
        }, 200);
        
        return lightning;
    }
    
    generateLightningPath(start, end, segments) {
        const points = [start.clone()];
        
        for (let i = 1; i < segments; i++) {
            const progress = i / segments;
            const point = start.clone().lerp(end, progress);
            
            // Add random jitter
            point.add(new THREE.Vector3(
                (Math.random() - 0.5) * 2,
                (Math.random() - 0.5) * 2,
                (Math.random() - 0.5) * 2
            ));
            
            points.push(point);
        }
        
        points.push(end.clone());
        return points;
    }
    
    // === ADVANCED EFFECTS ===
    
    addRainSplashes(area, intensity) {
        // Create ground splash effects
        const splashCount = Math.floor(intensity * 50);
        
        for (let i = 0; i < splashCount; i++) {
            setTimeout(() => {
                const x = (Math.random() - 0.5) * area;
                const z = (Math.random() - 0.5) * area;
                const splashPos = new THREE.Vector3(x, 0.1, z);
                
                this.createSplashEffect(splashPos);
            }, Math.random() * 1000);
        }
    }
    
    createSplashEffect(position) {
        const splash = this.createParticleSystem('sparks', position, {
            emissionDuration: 0.1,
            emissionRate: 50,
            velocity: {
                base: new THREE.Vector3(0, 1, 0),
                spread: new THREE.Vector3(2, 0.5, 2)
            },
            size: { start: 0.02, end: 0.01 },
            color: {
                start: new THREE.Color(0.8, 0.9, 1),
                end: new THREE.Color(0.6, 0.7, 0.8)
            },
            lifetime: { min: 0.2, max: 0.5 }
        });
    }
    
    updateWindEffect(particleSystem) {
        if (particleSystem && this.weatherSystem.windSpeed > 0) {
            const windForce = this.weatherSystem.windDirection.clone()
                              .multiplyScalar(this.weatherSystem.windSpeed);
            
            particleSystem.addForce(windForce);
        }
    }
    
    // === PARTICLE SYSTEM CLASS ===
    
    createExplosion(position, intensity = 1, type = 'fire') {
        console.log(`💥 Creating explosion at:`, position);
        
        const explosion = new THREE.Group();
        
        // Main blast
        const blast = this.createParticleSystem('fire', position, {
            emissionDuration: 0.5,
            emissionRate: 500 * intensity,
            velocity: {
                base: new THREE.Vector3(0, 0, 0),
                spread: new THREE.Vector3(8, 8, 8).multiplyScalar(intensity)
            }
        });
        
        // Smoke trail
        setTimeout(() => {
            this.createParticleSystem('smoke', position, {
                emissionDuration: 3,
                emissionRate: 100 * intensity
            });
        }, 200);
        
        // Sparks
        this.createParticleSystem('sparks', position, {
            emissionDuration: 1,
            emissionRate: 200 * intensity
        });
        
        // Shockwave effect
        this.createShockwave(position, intensity * 5);
        
        return explosion;
    }
    
    createShockwave(position, radius) {
        const shockwaveGeometry = new THREE.RingGeometry(0.1, 0.2, 32);
        const shockwaveMaterial = new THREE.MeshBasicMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.8,
            side: THREE.DoubleSide
        });
        
        const shockwave = new THREE.Mesh(shockwaveGeometry, shockwaveMaterial);
        shockwave.position.copy(position);
        shockwave.rotation.x = -Math.PI / 2;
        
        this.scene.add(shockwave);
        
        // Animate shockwave expansion
        const startTime = performance.now();
        const duration = 1000;
        
        const animate = () => {
            const elapsed = performance.now() - startTime;
            const progress = elapsed / duration;
            
            if (progress < 1) {
                const scale = progress * radius;
                shockwave.scale.setScalar(scale);
                shockwave.material.opacity = 0.8 * (1 - progress);
                
                requestAnimationFrame(animate);
            } else {
                this.scene.remove(shockwave);
            }
        };
        
        animate();
    }
    
    // === MANAGEMENT ===
    
    removeEffect(effectId) {
        const system = this.particleSystems.get(effectId);
        if (system) {
            this.scene.remove(system.mesh);
            this.currentParticleCount -= system.particleCount;
            this.particleSystems.delete(effectId);
            return true;
        }
        return false;
    }
    
    clearAllEffects() {
        this.particleSystems.forEach((system, id) => {
            this.scene.remove(system.mesh);
        });
        
        this.activeEffects.forEach(effect => {
            this.scene.remove(effect.mesh);
        });
        
        this.particleSystems.clear();
        this.activeEffects = [];
        this.currentParticleCount = 0;
        
        console.log('🧹 Cleared all particle effects');
    }
    
    setWeather(weatherType, intensity = 0.5) {
        // Clear existing weather effects
        this.clearWeatherEffects();
        
        // Create new weather effect
        this.createWeatherEffect(weatherType, intensity);
        
        this.weatherSystem.currentWeather = weatherType;
        this.weatherSystem.intensity = intensity;
        
        console.log(`🌦️ Set weather to: ${weatherType} (${Math.round(intensity * 100)}%)`);
    }
    
    clearWeatherEffects() {
        const weatherEffectIds = [];
        
        this.particleSystems.forEach((system, id) => {
            if (system.isWeatherEffect) {
                weatherEffectIds.push(id);
            }
        });
        
        weatherEffectIds.forEach(id => this.removeEffect(id));
    }
    
    // === UPDATE LOOP ===
    
    update() {
        // Update all particle systems
        this.particleSystems.forEach((system) => {
            if (system.update) {
                system.update();
            }
        });
        
        // Update active effects
        this.activeEffects.forEach((effect) => {
            if (effect.update) {
                effect.update();
            }
        });
        
        // Update weather system
        this.updateWeatherSystem();
    }
    
    updateWeatherSystem() {
        // Update wind vector based on time
        const time = performance.now() * 0.0001;
        this.windVector.set(
            Math.sin(time) * this.weatherSystem.windSpeed,
            0,
            Math.cos(time * 0.7) * this.weatherSystem.windSpeed
        );
        
        // Apply wind to applicable particle systems
        this.particleSystems.forEach((system) => {
            if (system.affectedByWind) {
                system.applyWind(this.windVector);
            }
        });
    }
    
    // === UTILITY ===
    
    getEffectInfo() {
        return {
            activeSystemsCount: this.particleSystems.size,
            activeEffectsCount: this.activeEffects.length,
            currentParticleCount: this.currentParticleCount,
            maxParticles: this.maxParticles,
            currentWeather: this.weatherSystem.currentWeather,
            windSpeed: this.weatherSystem.windSpeed
        };
    }
    
    setPerformanceLevel(level) {
        switch (level) {
            case 'low':
                this.maxParticles = 10000;
                break;
            case 'medium':
                this.maxParticles = 25000;
                break;
            case 'high':
                this.maxParticles = 50000;
                break;
            case 'ultra':
                this.maxParticles = 100000;
                break;
        }
        
        console.log(`🎯 Set particle performance level: ${level} (max: ${this.maxParticles})`);
    }
}

// Simplified ParticleSystem class
class ParticleSystem {
    constructor(template, position, options = {}) {
        this.template = template;
        this.position = position.clone();
        this.options = options;
        
        this.particles = [];
        this.particleCount = template.particleCount;
        this.emissionRate = template.emissionRate;
        this.isActive = true;
        this.age = 0;
        
        // Create geometry and material
        this.geometry = new THREE.BufferGeometry();
        this.material = new THREE.PointsMaterial({
            color: template.color.start,
            size: template.size.start,
            transparent: true,
            opacity: template.opacity.start,
            blending: template.blending || THREE.NormalBlending,
            sizeAttenuation: true
        });
        
        this.mesh = new THREE.Points(this.geometry, this.material);
        this.mesh.position.copy(position);
        
        this.initializeParticles();
    }
    
    initializeParticles() {
        const positions = new Float32Array(this.particleCount * 3);
        const velocities = new Float32Array(this.particleCount * 3);
        const lifetimes = new Float32Array(this.particleCount);
        
        for (let i = 0; i < this.particleCount; i++) {
            // Initialize particle data
            positions[i * 3] = 0;
            positions[i * 3 + 1] = 0;
            positions[i * 3 + 2] = 0;
            
            velocities[i * 3] = (Math.random() - 0.5) * 2;
            velocities[i * 3 + 1] = Math.random() * 2;
            velocities[i * 3 + 2] = (Math.random() - 0.5) * 2;
            
            lifetimes[i] = Math.random() * 2 + 1;
        }
        
        this.geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        this.velocities = velocities;
        this.lifetimes = lifetimes;
    }
    
    update() {
        if (!this.isActive) return;
        
        const positions = this.geometry.attributes.position.array;
        const deltaTime = 0.016; // Approximate 60fps
        
        for (let i = 0; i < this.particleCount; i++) {
            const i3 = i * 3;
            
            // Update position based on velocity
            positions[i3] += this.velocities[i3] * deltaTime;
            positions[i3 + 1] += this.velocities[i3 + 1] * deltaTime;
            positions[i3 + 2] += this.velocities[i3 + 2] * deltaTime;
            
            // Apply gravity
            if (this.template.gravity) {
                this.velocities[i3] += this.template.gravity.x * deltaTime;
                this.velocities[i3 + 1] += this.template.gravity.y * deltaTime;
                this.velocities[i3 + 2] += this.template.gravity.z * deltaTime;
            }
            
            // Update lifetime
            this.lifetimes[i] -= deltaTime;
            
            // Reset particle if lifetime expired
            if (this.lifetimes[i] <= 0) {
                positions[i3] = 0;
                positions[i3 + 1] = 0;
                positions[i3 + 2] = 0;
                
                this.lifetimes[i] = Math.random() * (this.template.lifetime.max - this.template.lifetime.min) + this.template.lifetime.min;
            }
        }
        
        this.geometry.attributes.position.needsUpdate = true;
        this.age += deltaTime;
    }
}

// Export for use in main application
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ParticleEffects;
} else if (typeof window !== 'undefined') {
    window.ParticleEffects = ParticleEffects;
}