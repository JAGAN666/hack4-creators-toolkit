/**
 * Advanced Renderer Module
 * Provides HDR rendering, post-processing effects, and advanced visual features
 */

class AdvancedRenderer {
    constructor(scene, camera, renderer) {
        this.scene = scene;
        this.camera = camera;
        this.renderer = renderer;
        
        // Post-processing
        this.composer = null;
        this.renderTarget = null;
        this.passes = {};
        
        // Effects
        this.bloomPass = null;
        this.fxaaPass = null;
        this.toneMappingPass = null;
        
        // Settings
        this.settings = {
            bloom: {
                enabled: true,
                strength: 0.3,
                radius: 0.8,
                threshold: 0.1
            },
            toneMapping: {
                enabled: true,
                exposure: 1.0,
                type: THREE.ACESFilmicToneMapping
            },
            antialiasing: {
                enabled: true,
                type: 'FXAA' // FXAA, SMAA, TAA
            },
            shadows: {
                enabled: true,
                type: THREE.PCFSoftShadowMap,
                cascade: true
            }
        };
        
        this.init();
    }
    
    init() {
        this.setupAdvancedRendering();
        this.setupPostProcessing();
        this.setupEffects();
        console.log('✅ Advanced renderer initialized');
    }
    
    setupAdvancedRendering() {
        // Enable advanced renderer features
        this.renderer.shadowMap.enabled = this.settings.shadows.enabled;
        this.renderer.shadowMap.type = this.settings.shadows.type;
        this.renderer.toneMapping = this.settings.toneMapping.type;
        this.renderer.toneMappingExposure = this.settings.toneMapping.exposure;
        this.renderer.outputColorSpace = THREE.SRGBColorSpace;
        
        // Enhanced shadow settings
        if (this.settings.shadows.enabled) {
            this.renderer.shadowMap.autoUpdate = true;
            this.renderer.shadowMap.needsUpdate = true;
        }
        
        // Enable advanced WebGL features
        const gl = this.renderer.getContext();
        if (gl.getExtension('EXT_color_buffer_float')) {
            console.log('✅ HDR rendering supported');
        }
        
        // Setup render targets for HDR
        this.createHDRRenderTarget();
    }
    
    createHDRRenderTarget() {
        this.renderTarget = new THREE.WebGLRenderTarget(
            window.innerWidth, 
            window.innerHeight, 
            {
                type: THREE.FloatType,
                format: THREE.RGBAFormat,
                colorSpace: THREE.LinearSRGBColorSpace,
                generateMipmaps: false,
                minFilter: THREE.LinearFilter,
                magFilter: THREE.LinearFilter,
                samples: 4 // MSAA
            }
        );
    }
    
    setupPostProcessing() {
        // We'll create a simple post-processing pipeline without external dependencies
        this.postProcessingUniforms = {
            tDiffuse: { value: null },
            uTime: { value: 0.0 },
            uResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
            uBloomStrength: { value: this.settings.bloom.strength },
            uExposure: { value: this.settings.toneMapping.exposure }
        };
        
        // Create post-processing material
        this.postProcessingMaterial = new THREE.ShaderMaterial({
            uniforms: this.postProcessingUniforms,
            vertexShader: this.getVertexShader(),
            fragmentShader: this.getFragmentShader()
        });
        
        // Full screen quad for post-processing
        this.postProcessingGeometry = new THREE.PlaneGeometry(2, 2);
        this.postProcessingMesh = new THREE.Mesh(this.postProcessingGeometry, this.postProcessingMaterial);
        
        // Post-processing scene
        this.postScene = new THREE.Scene();
        this.postCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
        this.postScene.add(this.postProcessingMesh);
    }
    
    getVertexShader() {
        return `
            varying vec2 vUv;
            
            void main() {
                vUv = uv;
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
        `;
    }
    
    getFragmentShader() {
        return `
            uniform sampler2D tDiffuse;
            uniform float uTime;
            uniform vec2 uResolution;
            uniform float uBloomStrength;
            uniform float uExposure;
            
            varying vec2 vUv;
            
            // Tone mapping function (ACES approximation)
            vec3 ACESToneMapping(vec3 color) {
                const float A = 2.51;
                const float B = 0.03;
                const float C = 2.43;
                const float D = 0.59;
                const float E = 0.14;
                return clamp((color * (A * color + B)) / (color * (C * color + D) + E), 0.0, 1.0);
            }
            
            // Simple bloom effect
            vec3 bloom(sampler2D tex, vec2 uv, float strength) {
                vec3 color = texture2D(tex, uv).rgb;
                vec3 bright = max(color - vec3(1.0), vec3(0.0));
                
                // Simple blur
                vec2 texelSize = 1.0 / uResolution;
                vec3 blur = vec3(0.0);
                
                for(int i = -2; i <= 2; i++) {
                    for(int j = -2; j <= 2; j++) {
                        vec2 offset = vec2(float(i), float(j)) * texelSize;
                        blur += texture2D(tex, uv + offset).rgb;
                    }
                }
                blur /= 25.0;
                
                return color + blur * bright * strength;
            }
            
            // FXAA implementation
            vec3 fxaa(sampler2D tex, vec2 uv) {
                vec2 texelSize = 1.0 / uResolution;
                
                vec3 colorCenter = texture2D(tex, uv).rgb;
                vec3 colorN = texture2D(tex, uv + vec2(0.0, -texelSize.y)).rgb;
                vec3 colorS = texture2D(tex, uv + vec2(0.0, texelSize.y)).rgb;
                vec3 colorE = texture2D(tex, uv + vec2(texelSize.x, 0.0)).rgb;
                vec3 colorW = texture2D(tex, uv + vec2(-texelSize.x, 0.0)).rgb;
                
                vec3 luma = vec3(0.299, 0.587, 0.114);
                float lumaCenter = dot(colorCenter, luma);
                float lumaN = dot(colorN, luma);
                float lumaS = dot(colorS, luma);
                float lumaE = dot(colorE, luma);
                float lumaW = dot(colorW, luma);
                
                float lumaMin = min(lumaCenter, min(min(lumaN, lumaS), min(lumaE, lumaW)));
                float lumaMax = max(lumaCenter, max(max(lumaN, lumaS), max(lumaE, lumaW)));
                float lumaRange = lumaMax - lumaMin;
                
                if(lumaRange < max(0.0833, lumaMax * 0.125)) {
                    return colorCenter;
                }
                
                // Simple edge detection and smoothing
                vec3 colorNW = texture2D(tex, uv + vec2(-texelSize.x, -texelSize.y)).rgb;
                vec3 colorNE = texture2D(tex, uv + vec2(texelSize.x, -texelSize.y)).rgb;
                vec3 colorSW = texture2D(tex, uv + vec2(-texelSize.x, texelSize.y)).rgb;
                vec3 colorSE = texture2D(tex, uv + vec2(texelSize.x, texelSize.y)).rgb;
                
                return (colorCenter + colorN + colorS + colorE + colorW + colorNW + colorNE + colorSW + colorSE) / 9.0;
            }
            
            void main() {
                vec3 color = texture2D(tDiffuse, vUv).rgb;
                
                // Apply bloom if enabled
                if(uBloomStrength > 0.0) {
                    color = bloom(tDiffuse, vUv, uBloomStrength);
                }
                
                // Apply FXAA antialiasing
                color = fxaa(tDiffuse, vUv);
                
                // Apply exposure
                color *= uExposure;
                
                // Apply tone mapping
                color = ACESToneMapping(color);
                
                // Gamma correction
                color = pow(color, vec3(1.0 / 2.2));
                
                gl_FragColor = vec4(color, 1.0);
            }
        `;
    }
    
    setupEffects() {
        // Initialize various visual effects
        this.setupAtmosphericScattering();
        this.setupVolumetricLighting();
        console.log('✅ Visual effects initialized');
    }
    
    setupAtmosphericScattering() {
        // Add atmospheric scattering effect to the scene
        const skyGeometry = new THREE.SphereGeometry(500, 32, 32);
        const skyMaterial = new THREE.ShaderMaterial({
            uniforms: {
                uTime: { value: 0 },
                uSunPosition: { value: new THREE.Vector3(50, 50, 25) },
                uSkyColor: { value: new THREE.Color(0x87CEEB) },
                uHorizonColor: { value: new THREE.Color(0xffffff) }
            },
            vertexShader: `
                varying vec3 vWorldPosition;
                varying vec3 vNormal;
                
                void main() {
                    vWorldPosition = (modelMatrix * vec4(position, 1.0)).xyz;
                    vNormal = normalize(normalMatrix * normal);
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                }
            `,
            fragmentShader: `
                uniform float uTime;
                uniform vec3 uSunPosition;
                uniform vec3 uSkyColor;
                uniform vec3 uHorizonColor;
                
                varying vec3 vWorldPosition;
                varying vec3 vNormal;
                
                void main() {
                    vec3 viewDirection = normalize(vWorldPosition - cameraPosition);
                    vec3 sunDirection = normalize(uSunPosition);
                    
                    float sunDot = dot(viewDirection, sunDirection);
                    float heightFactor = abs(viewDirection.y);
                    
                    // Sky gradient
                    vec3 skyColor = mix(uHorizonColor, uSkyColor, heightFactor);
                    
                    // Sun halo
                    float sunHalo = pow(max(0.0, sunDot), 32.0);
                    vec3 sunColor = vec3(1.0, 0.9, 0.7) * sunHalo * 2.0;
                    
                    vec3 finalColor = skyColor + sunColor;
                    gl_FragColor = vec4(finalColor, 1.0);
                }
            `,
            side: THREE.BackSide
        });
        
        this.skyMesh = new THREE.Mesh(skyGeometry, skyMaterial);
        this.scene.add(this.skyMesh);
    }
    
    setupVolumetricLighting() {
        // Create god rays / volumetric lighting effect
        this.volumetricUniforms = {
            uTime: { value: 0 },
            uLightPosition: { value: new THREE.Vector3(50, 50, 25) },
            uLightIntensity: { value: 1.0 }
        };
    }
    
    // Enhanced lighting setup
    setupAdvancedLighting() {
        // Clear existing lights
        const lightsToRemove = [];
        this.scene.traverse((child) => {
            if (child.isLight) {
                lightsToRemove.push(child);
            }
        });
        lightsToRemove.forEach(light => this.scene.remove(light));
        
        // Ambient light
        const ambientLight = new THREE.AmbientLight(0x404040, 0.2);
        this.scene.add(ambientLight);
        
        // Main directional light (sun)
        const sunLight = new THREE.DirectionalLight(0xffffff, 1.2);
        sunLight.position.set(50, 50, 25);
        sunLight.castShadow = true;
        
        // High quality shadows
        sunLight.shadow.mapSize.width = 4096;
        sunLight.shadow.mapSize.height = 4096;
        sunLight.shadow.camera.near = 0.5;
        sunLight.shadow.camera.far = 500;
        sunLight.shadow.camera.left = -100;
        sunLight.shadow.camera.right = 100;
        sunLight.shadow.camera.top = 100;
        sunLight.shadow.camera.bottom = -100;
        sunLight.shadow.bias = -0.0001;
        sunLight.shadow.normalBias = 0.02;
        
        this.scene.add(sunLight);
        this.sunLight = sunLight;
        
        // Secondary fill light
        const fillLight = new THREE.DirectionalLight(0x87CEEB, 0.4);
        fillLight.position.set(-25, 25, 25);
        this.scene.add(fillLight);
        
        // Rim light
        const rimLight = new THREE.DirectionalLight(0xffffff, 0.3);
        rimLight.position.set(0, 25, -50);
        this.scene.add(rimLight);
        
        console.log('✅ Advanced lighting setup complete');
    }
    
    // Render method
    render() {
        // Update time uniforms
        const time = performance.now() * 0.001;
        
        if (this.postProcessingUniforms) {
            this.postProcessingUniforms.uTime.value = time;
        }
        
        if (this.skyMesh) {
            this.skyMesh.material.uniforms.uTime.value = time;
        }
        
        // Render to HDR render target first
        this.renderer.setRenderTarget(this.renderTarget);
        this.renderer.render(this.scene, this.camera);
        
        // Apply post-processing
        this.postProcessingUniforms.tDiffuse.value = this.renderTarget.texture;
        
        this.renderer.setRenderTarget(null);
        this.renderer.render(this.postScene, this.postCamera);
    }
    
    // Update method for animations
    update(deltaTime) {
        // Animate sky
        if (this.skyMesh) {
            this.skyMesh.material.uniforms.uTime.value = performance.now() * 0.001;
        }
        
        // Update sun position (day/night cycle)
        if (this.sunLight) {
            const time = performance.now() * 0.0001;
            this.sunLight.position.x = Math.cos(time) * 50;
            this.sunLight.position.y = Math.sin(time) * 30 + 20;
        }
    }
    
    // Resize handler
    resize(width, height) {
        if (this.renderTarget) {
            this.renderTarget.setSize(width, height);
        }
        
        if (this.postProcessingUniforms) {
            this.postProcessingUniforms.uResolution.value.set(width, height);
        }
    }
    
    // Settings management
    updateSettings(newSettings) {
        Object.assign(this.settings, newSettings);
        
        // Apply settings
        if (newSettings.bloom) {
            this.postProcessingUniforms.uBloomStrength.value = this.settings.bloom.strength;
        }
        
        if (newSettings.toneMapping) {
            this.renderer.toneMapping = this.settings.toneMapping.type;
            this.renderer.toneMappingExposure = this.settings.toneMapping.exposure;
            this.postProcessingUniforms.uExposure.value = this.settings.toneMapping.exposure;
        }
        
        if (newSettings.shadows) {
            this.renderer.shadowMap.enabled = this.settings.shadows.enabled;
            this.renderer.shadowMap.type = this.settings.shadows.type;
        }
    }
    
    // Get current performance info
    getPerformanceInfo() {
        return {
            renderCalls: this.renderer.info.render.calls,
            triangles: this.renderer.info.render.triangles,
            points: this.renderer.info.render.points,
            lines: this.renderer.info.render.lines,
            programs: this.renderer.info.programs.length,
            geometries: this.renderer.info.memory.geometries,
            textures: this.renderer.info.memory.textures
        };
    }
}

// Export for use in main application
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AdvancedRenderer;
} else if (typeof window !== 'undefined') {
    window.AdvancedRenderer = AdvancedRenderer;
}