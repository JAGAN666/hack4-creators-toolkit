/**
 * Spatial Audio Engine
 * Handles 3D positional audio and immersive soundscapes
 */

class SpatialAudioEngine {
    constructor(camera, scene) {
        this.camera = camera;
        this.scene = scene;
        
        // Audio context and listener
        this.audioContext = null;
        this.audioListener = null;
        this.masterVolume = 1.0;
        
        // Audio sources and groups
        this.audioSources = new Map();
        this.audioGroups = new Map();
        this.ambientSounds = new Map();
        
        // Loading and caching
        this.audioLoader = new THREE.AudioLoader();
        this.audioCache = new Map();
        this.loadingQueue = [];
        
        // Environmental audio
        this.reverb = null;
        this.environmentPresets = new Map();
        
        // Real-time effects
        this.analyser = null;
        this.musicVisualizer = null;
        
        // Settings
        this.settings = {
            enabled: true,
            spatialAudio: true,
            reverbEnabled: true,
            occlusionEnabled: true,
            dopplerEnabled: false,
            maxDistance: 100,
            rolloffFactor: 1,
            distanceModel: 'inverse'
        };
        
        this.init();
    }
    
    async init() {
        console.log('🔊 Initializing Spatial Audio Engine...');
        
        try {
            await this.initAudioContext();
            this.setupAudioListener();
            this.createEnvironmentPresets();
            this.setupEffects();
            
            console.log('✅ Spatial Audio Engine initialized');
        } catch (error) {
            console.warn('⚠️ Audio initialization failed:', error.message);
            this.settings.enabled = false;
        }
    }
    
    async initAudioContext() {
        // Create audio context
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) {
            throw new Error('Web Audio API not supported');
        }
        
        this.audioContext = new AudioContext();
        
        // Resume context if needed (browser autoplay policy)
        if (this.audioContext.state === 'suspended') {
            await this.audioContext.resume();
        }
        
        console.log('✅ Audio context created');
    }
    
    setupAudioListener() {
        // Create Three.js audio listener
        this.audioListener = new THREE.AudioListener();
        this.camera.add(this.audioListener);
        
        // Configure listener properties
        if (this.settings.dopplerEnabled) {
            this.audioListener.setMasterVolume(this.masterVolume);
        }
        
        console.log('✅ Audio listener setup complete');
    }
    
    createEnvironmentPresets() {
        // Define reverb and environmental presets
        this.environmentPresets.set('forest', {
            name: 'Forest',
            reverb: {
                roomSize: 0.8,
                decay: 2.5,
                wetness: 0.3
            },
            ambient: 'forest-ambient.ogg',
            effects: ['birds', 'rustling']
        });
        
        this.environmentPresets.set('space', {
            name: 'Space',
            reverb: {
                roomSize: 1.0,
                decay: 8.0,
                wetness: 0.1
            },
            ambient: 'space-ambient.ogg',
            effects: ['engine-hum', 'radio-static']
        });
        
        this.environmentPresets.set('city', {
            name: 'City',
            reverb: {
                roomSize: 0.6,
                decay: 1.8,
                wetness: 0.4
            },
            ambient: 'city-ambient.ogg',
            effects: ['traffic', 'sirens']
        });
        
        this.environmentPresets.set('underwater', {
            name: 'Underwater',
            reverb: {
                roomSize: 0.9,
                decay: 3.5,
                wetness: 0.8
            },
            ambient: 'underwater-ambient.ogg',
            effects: ['bubbles', 'whale-calls']
        });
        
        this.environmentPresets.set('studio', {
            name: 'Studio',
            reverb: {
                roomSize: 0.3,
                decay: 0.8,
                wetness: 0.1
            },
            ambient: null,
            effects: ['keyboard', 'mouse-clicks']
        });
        
        console.log(`✅ Created ${this.environmentPresets.size} environment presets`);
    }
    
    setupEffects() {
        // Create audio analyser for visualizations
        this.analyser = this.audioContext.createAnalyser();
        this.analyser.fftSize = 256;
        this.analyser.connect(this.audioContext.destination);
        
        // Create reverb effect
        if (this.settings.reverbEnabled) {
            this.createReverbEffect();
        }
        
        console.log('✅ Audio effects setup complete');
    }
    
    createReverbEffect() {
        // Create convolver for reverb
        this.reverb = this.audioContext.createConvolver();
        
        // Generate impulse response for reverb
        this.generateReverbImpulse(2, 2, false);
    }
    
    generateReverbImpulse(duration, decay, reverse) {
        const sampleRate = this.audioContext.sampleRate;
        const length = sampleRate * duration;
        const impulse = this.audioContext.createBuffer(2, length, sampleRate);
        
        for (let channel = 0; channel < 2; channel++) {
            const channelData = impulse.getChannelData(channel);
            
            for (let i = 0; i < length; i++) {
                const n = reverse ? length - i : i;
                channelData[i] = (Math.random() * 2 - 1) * Math.pow(1 - n / length, decay);
            }
        }
        
        this.reverb.buffer = impulse;
    }
    
    // === AUDIO LOADING ===
    
    async loadAudio(url, name) {
        if (this.audioCache.has(name)) {
            return this.audioCache.get(name);
        }
        
        return new Promise((resolve, reject) => {
            this.audioLoader.load(
                url,
                (audioBuffer) => {
                    this.audioCache.set(name, audioBuffer);
                    console.log(`✅ Loaded audio: ${name}`);
                    resolve(audioBuffer);
                },
                (progress) => {
                    console.log(`Loading audio ${name}: ${Math.round(progress.loaded / progress.total * 100)}%`);
                },
                (error) => {
                    console.error(`Failed to load audio ${name}:`, error);
                    reject(error);
                }
            );
        });
    }
    
    async preloadEnvironmentAudio(environmentName) {
        const preset = this.environmentPresets.get(environmentName);
        if (!preset) return;
        
        const loadPromises = [];
        
        // Load ambient sound
        if (preset.ambient) {
            loadPromises.push(this.loadAudio(`sounds/${preset.ambient}`, `${environmentName}-ambient`));
        }
        
        // Load effect sounds
        if (preset.effects) {
            preset.effects.forEach(effect => {
                loadPromises.push(this.loadAudio(`sounds/${effect}.ogg`, effect));
            });
        }
        
        try {
            await Promise.all(loadPromises);
            console.log(`✅ Preloaded audio for environment: ${environmentName}`);
        } catch (error) {
            console.warn(`⚠️ Some audio files failed to load for ${environmentName}:`, error);
        }
    }
    
    // === AUDIO SOURCE MANAGEMENT ===
    
    createPositionalAudio(audioBuffer, position, options = {}) {
        if (!this.settings.enabled || !this.audioListener) return null;
        
        const audio = new THREE.PositionalAudio(this.audioListener);
        audio.setBuffer(audioBuffer);
        
        // Configure spatial properties
        audio.setRefDistance(options.refDistance || 1);
        audio.setMaxDistance(options.maxDistance || this.settings.maxDistance);
        audio.setRolloffFactor(options.rolloffFactor || this.settings.rolloffFactor);
        audio.setDistanceModel(options.distanceModel || this.settings.distanceModel);
        audio.setDirectionalCone(options.coneInnerAngle || 360, options.coneOuterAngle || 0, options.coneOuterGain || 0);
        
        // Set volume and loop
        audio.setVolume(options.volume || 1.0);
        audio.setLoop(options.loop || false);
        
        // Create invisible mesh to hold the audio
        const geometry = new THREE.SphereGeometry(0.1, 8, 8);
        const material = new THREE.MeshBasicMaterial({ visible: false });
        const audioMesh = new THREE.Mesh(geometry, material);
        
        audioMesh.add(audio);
        audioMesh.position.copy(position);
        
        // Store reference
        const audioId = `audio_${Date.now()}_${Math.random()}`;
        this.audioSources.set(audioId, {
            audio,
            mesh: audioMesh,
            options
        });
        
        return { id: audioId, mesh: audioMesh, audio };
    }
    
    createAmbientAudio(audioBuffer, options = {}) {
        if (!this.settings.enabled || !this.audioListener) return null;
        
        const audio = new THREE.Audio(this.audioListener);
        audio.setBuffer(audioBuffer);
        audio.setLoop(options.loop !== false);
        audio.setVolume(options.volume || 0.5);
        
        const audioId = `ambient_${Date.now()}`;
        this.ambientSounds.set(audioId, audio);
        
        return { id: audioId, audio };
    }
    
    playSound(audioId, delay = 0) {
        const source = this.audioSources.get(audioId) || this.ambientSounds.get(audioId);
        if (!source) return false;
        
        const audio = source.audio || source;
        
        if (delay > 0) {
            setTimeout(() => {
                if (audio.isPlaying) audio.stop();
                audio.play();
            }, delay * 1000);
        } else {
            if (audio.isPlaying) audio.stop();
            audio.play();
        }
        
        return true;
    }
    
    stopSound(audioId, fadeOut = 0) {
        const source = this.audioSources.get(audioId) || this.ambientSounds.get(audioId);
        if (!source) return false;
        
        const audio = source.audio || source;
        
        if (fadeOut > 0) {
            this.fadeOutAudio(audio, fadeOut);
        } else {
            audio.stop();
        }
        
        return true;
    }
    
    pauseSound(audioId) {
        const source = this.audioSources.get(audioId) || this.ambientSounds.get(audioId);
        if (!source) return false;
        
        const audio = source.audio || source;
        audio.pause();
        return true;
    }
    
    setSoundVolume(audioId, volume) {
        const source = this.audioSources.get(audioId) || this.ambientSounds.get(audioId);
        if (!source) return false;
        
        const audio = source.audio || source;
        audio.setVolume(Math.max(0, Math.min(1, volume)));
        return true;
    }
    
    // === ENVIRONMENT AUDIO ===
    
    async setEnvironment(environmentName) {
        const preset = this.environmentPresets.get(environmentName);
        if (!preset) {
            console.warn(`Environment preset '${environmentName}' not found`);
            return;
        }
        
        console.log(`🌍 Setting audio environment: ${preset.name}`);
        
        // Stop current ambient sounds
        this.stopAllAmbient();
        
        // Load environment audio if not cached
        await this.preloadEnvironmentAudio(environmentName);
        
        // Setup reverb
        if (this.settings.reverbEnabled && preset.reverb) {
            this.configureReverb(preset.reverb);
        }
        
        // Start ambient sound
        if (preset.ambient) {
            const ambientBuffer = this.audioCache.get(`${environmentName}-ambient`);
            if (ambientBuffer) {
                const ambient = this.createAmbientAudio(ambientBuffer, {
                    loop: true,
                    volume: 0.3
                });
                
                if (ambient) {
                    this.playSound(ambient.id);
                    // Fade in
                    this.fadeInAudio(ambient.audio, 2);
                }
            }
        }
        
        // Add environmental effects
        this.addEnvironmentalEffects(preset);
    }
    
    configureReverb(reverbSettings) {
        if (!this.reverb) return;
        
        // Generate new impulse response based on settings
        this.generateReverbImpulse(
            reverbSettings.decay || 2,
            2,
            false
        );
        
        console.log(`🔊 Configured reverb: room=${reverbSettings.roomSize}, decay=${reverbSettings.decay}`);
    }
    
    addEnvironmentalEffects(preset) {
        if (!preset.effects) return;
        
        preset.effects.forEach((effectName, index) => {
            const effectBuffer = this.audioCache.get(effectName);
            if (!effectBuffer) return;
            
            // Create random positioned effect sounds
            setTimeout(() => {
                const position = new THREE.Vector3(
                    (Math.random() - 0.5) * 100,
                    Math.random() * 10,
                    (Math.random() - 0.5) * 100
                );
                
                const effect = this.createPositionalAudio(effectBuffer, position, {
                    volume: 0.2 + Math.random() * 0.3,
                    refDistance: 5,
                    maxDistance: 50
                });
                
                if (effect) {
                    this.scene.add(effect.mesh);
                    this.playSound(effect.id);
                    
                    // Random repeat
                    if (Math.random() < 0.7) {
                        setInterval(() => {
                            if (Math.random() < 0.3) {
                                this.playSound(effect.id);
                            }
                        }, 5000 + Math.random() * 15000);
                    }
                }
            }, index * 1000);
        });
    }
    
    // === AUDIO EFFECTS ===
    
    fadeInAudio(audio, duration) {
        if (!audio) return;
        
        const startVolume = 0;
        const targetVolume = audio.getVolume();
        audio.setVolume(startVolume);
        
        const startTime = Date.now();
        const fade = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / (duration * 1000), 1);
            const volume = startVolume + (targetVolume - startVolume) * progress;
            
            audio.setVolume(volume);
            
            if (progress < 1) {
                requestAnimationFrame(fade);
            }
        };
        fade();
    }
    
    fadeOutAudio(audio, duration, stopAfter = true) {
        if (!audio) return;
        
        const startVolume = audio.getVolume();
        const startTime = Date.now();
        
        const fade = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / (duration * 1000), 1);
            const volume = startVolume * (1 - progress);
            
            audio.setVolume(volume);
            
            if (progress < 1) {
                requestAnimationFrame(fade);
            } else if (stopAfter) {
                audio.stop();
            }
        };
        fade();
    }
    
    // === INTERACTIVE AUDIO ===
    
    createInteractiveAudio(audioBuffer, triggerObject, options = {}) {
        const audioData = this.createPositionalAudio(audioBuffer, triggerObject.position, options);
        if (!audioData) return null;
        
        // Add trigger interaction
        triggerObject.userData.audioTrigger = {
            audioId: audioData.id,
            triggerDistance: options.triggerDistance || 2,
            autoPlay: options.autoPlay !== false,
            triggerOnce: options.triggerOnce || false,
            hasTriggered: false
        };
        
        this.scene.add(audioData.mesh);
        return audioData;
    }
    
    updateInteractiveAudio() {
        const listenerPosition = this.audioListener.position;
        
        this.scene.traverse((object) => {
            if (object.userData.audioTrigger) {
                const trigger = object.userData.audioTrigger;
                const distance = listenerPosition.distanceTo(object.position);
                
                if (distance <= trigger.triggerDistance) {
                    if (trigger.autoPlay && (!trigger.triggerOnce || !trigger.hasTriggered)) {
                        this.playSound(trigger.audioId);
                        trigger.hasTriggered = true;
                    }
                }
            }
        });
    }
    
    // === MUSIC VISUALIZATION ===
    
    createMusicVisualizer(audioSource, visualizationMesh) {
        if (!this.analyser) return null;
        
        // Connect audio to analyser
        if (audioSource.context) {
            audioSource.connect(this.analyser);
        }
        
        const bufferLength = this.analyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);
        
        return {
            update: () => {
                this.analyser.getByteFrequencyData(dataArray);
                
                // Update visualization mesh based on audio data
                if (visualizationMesh && visualizationMesh.geometry) {
                    const positions = visualizationMesh.geometry.attributes.position.array;
                    
                    for (let i = 0; i < Math.min(bufferLength, positions.length / 3); i++) {
                        const frequency = dataArray[i] / 255.0;
                        positions[i * 3 + 1] = frequency * 10; // Y position
                    }
                    
                    visualizationMesh.geometry.attributes.position.needsUpdate = true;
                }
            }
        };
    }
    
    // === CLEANUP ===
    
    stopAllSounds() {
        this.audioSources.forEach((source, id) => {
            this.stopSound(id);
        });
        
        this.ambientSounds.forEach((audio, id) => {
            this.stopSound(id);
        });
    }
    
    stopAllAmbient() {
        this.ambientSounds.forEach((audio, id) => {
            this.stopSound(id, 1); // 1 second fade out
        });
    }
    
    removeAudioSource(audioId) {
        const source = this.audioSources.get(audioId);
        if (source) {
            this.stopSound(audioId);
            this.scene.remove(source.mesh);
            this.audioSources.delete(audioId);
            return true;
        }
        
        if (this.ambientSounds.has(audioId)) {
            this.stopSound(audioId);
            this.ambientSounds.delete(audioId);
            return true;
        }
        
        return false;
    }
    
    setMasterVolume(volume) {
        this.masterVolume = Math.max(0, Math.min(1, volume));
        
        if (this.audioListener) {
            this.audioListener.setMasterVolume(this.masterVolume);
        }
        
        console.log(`🔊 Master volume set to: ${Math.round(this.masterVolume * 100)}%`);
    }
    
    // === SETTINGS ===
    
    updateSettings(newSettings) {
        Object.assign(this.settings, newSettings);
        
        // Apply settings changes
        if (newSettings.spatialAudio !== undefined) {
            // Toggle spatial audio processing
            console.log(`Spatial audio: ${this.settings.spatialAudio ? 'enabled' : 'disabled'}`);
        }
        
        if (newSettings.enabled !== undefined) {
            if (!this.settings.enabled) {
                this.stopAllSounds();
            }
        }
    }
    
    getAudioInfo() {
        return {
            enabled: this.settings.enabled,
            contextState: this.audioContext?.state,
            activeSources: this.audioSources.size,
            ambientSounds: this.ambientSounds.size,
            cachedAudio: this.audioCache.size,
            masterVolume: this.masterVolume
        };
    }
    
    // === UPDATE LOOP ===
    
    update() {
        if (!this.settings.enabled) return;
        
        // Update interactive audio triggers
        this.updateInteractiveAudio();
        
        // Update music visualizations
        if (this.musicVisualizer) {
            this.musicVisualizer.update();
        }
    }
}

// Export for use in main application
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SpatialAudioEngine;
} else if (typeof window !== 'undefined') {
    window.SpatialAudioEngine = SpatialAudioEngine;
}