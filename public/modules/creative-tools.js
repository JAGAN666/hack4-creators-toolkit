/**
 * Creative Tools System
 * Provides 3D modeling, sculpting, painting, and animation tools
 */

class CreativeTools {
    constructor(scene, camera, renderer, xrManager) {
        this.scene = scene;
        this.camera = camera;
        this.renderer = renderer;
        this.xrManager = xrManager;
        
        // Tool state
        this.activeTool = null;
        this.toolMode = 'select'; // select, create, edit, paint, sculpt, animate
        
        // Selection system
        this.selectedObjects = [];
        this.selectionBox = null;
        this.transformControls = null;
        
        // Creation tools
        this.primitiveLibrary = new Map();
        this.materialLibrary = new Map();
        this.brushLibrary = new Map();
        
        // Painting system
        this.paintBrush = null;
        this.paintCanvas = null;
        this.paintTexture = null;
        this.paintMaterial = null;
        
        // Sculpting system
        this.sculptBrush = null;
        this.sculptMesh = null;
        this.sculptVertices = [];
        
        // Animation system
        this.animationTimeline = null;
        this.keyframes = new Map();
        this.animationClock = new THREE.Clock();
        
        // History system
        this.history = [];
        this.historyIndex = -1;
        this.maxHistorySize = 50;
        
        // Settings
        this.settings = {
            snapToGrid: false,
            gridSize: 1,
            symmetryMode: false,
            symmetryAxis: 'x',
            autoSave: true,
            brushSize: 1.0,
            brushStrength: 0.5,
            paintColor: new THREE.Color(1, 1, 1)
        };
        
        this.init();
    }
    
    init() {
        console.log('🎨 Initializing Creative Tools...');
        
        this.setupPrimitives();
        this.setupMaterials();
        this.setupBrushes();
        this.setupTransformControls();
        this.setupHistory();
        
        console.log('✅ Creative Tools initialized');
    }
    
    // === SETUP METHODS ===
    
    setupPrimitives() {
        // Basic geometric primitives
        this.primitiveLibrary.set('cube', {
            name: 'Cube',
            geometry: () => new THREE.BoxGeometry(1, 1, 1),
            material: () => new THREE.MeshLambertMaterial({ color: 0x888888 })
        });
        
        this.primitiveLibrary.set('sphere', {
            name: 'Sphere',
            geometry: () => new THREE.SphereGeometry(0.5, 16, 12),
            material: () => new THREE.MeshLambertMaterial({ color: 0x888888 })
        });
        
        this.primitiveLibrary.set('cylinder', {
            name: 'Cylinder',
            geometry: () => new THREE.CylinderGeometry(0.5, 0.5, 1, 16),
            material: () => new THREE.MeshLambertMaterial({ color: 0x888888 })
        });
        
        this.primitiveLibrary.set('cone', {
            name: 'Cone',
            geometry: () => new THREE.ConeGeometry(0.5, 1, 16),
            material: () => new THREE.MeshLambertMaterial({ color: 0x888888 })
        });
        
        this.primitiveLibrary.set('plane', {
            name: 'Plane',
            geometry: () => new THREE.PlaneGeometry(1, 1, 10, 10),
            material: () => new THREE.MeshLambertMaterial({ color: 0x888888, side: THREE.DoubleSide })
        });
        
        this.primitiveLibrary.set('torus', {
            name: 'Torus',
            geometry: () => new THREE.TorusGeometry(0.4, 0.2, 8, 16),
            material: () => new THREE.MeshLambertMaterial({ color: 0x888888 })
        });
        
        console.log(`✅ Loaded ${this.primitiveLibrary.size} primitive shapes`);
    }
    
    setupMaterials() {
        // Material presets
        this.materialLibrary.set('default', {
            name: 'Default',
            create: () => new THREE.MeshLambertMaterial({ color: 0x888888 })
        });
        
        this.materialLibrary.set('metallic', {
            name: 'Metallic',
            create: () => new THREE.MeshStandardMaterial({
                color: 0x888888,
                metalness: 0.8,
                roughness: 0.2
            })
        });
        
        this.materialLibrary.set('glass', {
            name: 'Glass',
            create: () => new THREE.MeshPhysicalMaterial({
                color: 0xffffff,
                transparent: true,
                opacity: 0.3,
                transmission: 0.9,
                thickness: 0.1
            })
        });
        
        this.materialLibrary.set('emissive', {
            name: 'Emissive',
            create: () => new THREE.MeshBasicMaterial({
                color: 0x00ffff,
                transparent: true,
                opacity: 0.8
            })
        });
        
        this.materialLibrary.set('wood', {
            name: 'Wood',
            create: () => new THREE.MeshLambertMaterial({
                color: 0x8B4513
            })
        });
        
        this.materialLibrary.set('plastic', {
            name: 'Plastic',
            create: () => new THREE.MeshStandardMaterial({
                color: 0xff4444,
                metalness: 0,
                roughness: 0.8
            })
        });
        
        console.log(`✅ Loaded ${this.materialLibrary.size} material presets`);
    }
    
    setupBrushes() {
        // Sculpting and painting brushes
        this.brushLibrary.set('standard', {
            name: 'Standard',
            type: 'sculpt',
            strength: 1.0,
            falloff: 'smooth',
            operation: 'add'
        });
        
        this.brushLibrary.set('inflate', {
            name: 'Inflate',
            type: 'sculpt',
            strength: 0.8,
            falloff: 'smooth',
            operation: 'inflate'
        });
        
        this.brushLibrary.set('smooth', {
            name: 'Smooth',
            type: 'sculpt',
            strength: 0.5,
            falloff: 'linear',
            operation: 'smooth'
        });
        
        this.brushLibrary.set('paint', {
            name: 'Paint',
            type: 'paint',
            strength: 1.0,
            falloff: 'soft',
            blendMode: 'normal'
        });
        
        this.brushLibrary.set('erase', {
            name: 'Erase',
            type: 'paint',
            strength: 1.0,
            falloff: 'hard',
            blendMode: 'erase'
        });
        
        console.log(`✅ Loaded ${this.brushLibrary.size} brush presets`);
    }
    
    setupTransformControls() {
        // Create transform controls for object manipulation
        this.transformControls = new THREE.Group();
        
        // Create gizmo handles (simplified)
        this.createTransformGizmo();
        
        // Add to scene but keep invisible initially
        this.transformControls.visible = false;
        this.scene.add(this.transformControls);
        
        console.log('✅ Transform controls setup complete');
    }
    
    createTransformGizmo() {
        // Translation arrows
        const arrowGeometry = new THREE.ConeGeometry(0.05, 0.2, 8);
        const xArrowMaterial = new THREE.MeshBasicMaterial({ color: 0xff0000 });
        const yArrowMaterial = new THREE.MeshBasicMaterial({ color: 0x00ff00 });
        const zArrowMaterial = new THREE.MeshBasicMaterial({ color: 0x0000ff });
        
        const xArrow = new THREE.Mesh(arrowGeometry, xArrowMaterial);
        xArrow.position.set(1, 0, 0);
        xArrow.rotateZ(-Math.PI / 2);
        xArrow.userData = { axis: 'x', type: 'translate' };
        
        const yArrow = new THREE.Mesh(arrowGeometry, yArrowMaterial);
        yArrow.position.set(0, 1, 0);
        yArrow.userData = { axis: 'y', type: 'translate' };
        
        const zArrow = new THREE.Mesh(arrowGeometry, zArrowMaterial);
        zArrow.position.set(0, 0, 1);
        zArrow.rotateX(Math.PI / 2);
        zArrow.userData = { axis: 'z', type: 'translate' };
        
        this.transformControls.add(xArrow, yArrow, zArrow);
        
        // Axis lines
        const lineGeometry = new THREE.CylinderGeometry(0.01, 0.01, 0.8, 8);
        
        const xLine = new THREE.Mesh(lineGeometry, xArrowMaterial);
        xLine.position.set(0.4, 0, 0);
        xLine.rotateZ(Math.PI / 2);
        
        const yLine = new THREE.Mesh(lineGeometry, yArrowMaterial);
        yLine.position.set(0, 0.4, 0);
        
        const zLine = new THREE.Mesh(lineGeometry, zArrowMaterial);
        zLine.position.set(0, 0, 0.4);
        zLine.rotateX(Math.PI / 2);
        
        this.transformControls.add(xLine, yLine, zLine);
    }
    
    setupHistory() {
        this.history = [];
        this.historyIndex = -1;
        
        // Save initial state
        this.saveHistoryState('Initial state');
        
        console.log('✅ History system initialized');
    }
    
    // === TOOL ACTIVATION ===
    
    activateTool(toolName) {
        console.log(`🛠️ Activating tool: ${toolName}`);
        
        // Deactivate current tool
        if (this.activeTool) {
            this.deactivateTool(this.activeTool);
        }
        
        this.activeTool = toolName;
        
        switch (toolName) {
            case 'select':
                this.toolMode = 'select';
                break;
            case 'modeling':
                this.toolMode = 'create';
                this.showPrimitiveMenu();
                break;
            case 'sculpting':
                this.toolMode = 'sculpt';
                this.setupSculpting();
                break;
            case 'painting':
                this.toolMode = 'paint';
                this.setupPainting();
                break;
            case 'animation':
                this.toolMode = 'animate';
                this.setupAnimation();
                break;
            case 'materials':
                this.showMaterialEditor();
                break;
            case 'lighting':
                this.showLightingTools();
                break;
        }
    }
    
    deactivateTool(toolName) {
        switch (toolName) {
            case 'sculpting':
                this.cleanupSculpting();
                break;
            case 'painting':
                this.cleanupPainting();
                break;
            case 'animation':
                this.cleanupAnimation();
                break;
        }
        
        // Hide transform controls
        this.transformControls.visible = false;
    }
    
    // === OBJECT CREATION ===
    
    createPrimitive(primitiveType, position = new THREE.Vector3(0, 0, 0)) {
        const primitive = this.primitiveLibrary.get(primitiveType);
        if (!primitive) {
            console.warn(`Unknown primitive type: ${primitiveType}`);
            return null;
        }
        
        const geometry = primitive.geometry();
        const material = primitive.material();
        const mesh = new THREE.Mesh(geometry, material);
        
        mesh.position.copy(position);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        
        // Add creative tools metadata
        mesh.userData.createdBy = 'CreativeTools';
        mesh.userData.type = 'primitive';
        mesh.userData.primitiveType = primitiveType;
        mesh.userData.editable = true;
        
        this.scene.add(mesh);
        
        // Select the newly created object
        this.selectObject(mesh);
        
        // Save to history
        this.saveHistoryState(`Created ${primitive.name}`);
        
        console.log(`✅ Created ${primitive.name} at position:`, position);
        return mesh;
    }
    
    duplicateObject(object) {
        if (!object) return null;
        
        const cloned = object.clone();
        cloned.position.add(new THREE.Vector3(1, 0, 1)); // Offset from original
        
        this.scene.add(cloned);
        this.selectObject(cloned);
        
        this.saveHistoryState('Duplicated object');
        return cloned;
    }
    
    deleteObject(object) {
        if (!object) return false;
        
        // Remove from selection
        this.deselectObject(object);
        
        // Remove from scene
        this.scene.remove(object);
        
        // Clean up geometry and materials
        if (object.geometry) object.geometry.dispose();
        if (object.material) {
            if (Array.isArray(object.material)) {
                object.material.forEach(mat => mat.dispose());
            } else {
                object.material.dispose();
            }
        }
        
        this.saveHistoryState('Deleted object');
        return true;
    }
    
    // === SELECTION SYSTEM ===
    
    selectObject(object) {
        if (!object || this.selectedObjects.includes(object)) return;
        
        this.selectedObjects.push(object);
        
        // Highlight selected object
        this.highlightObject(object, true);
        
        // Show transform controls for single selection
        if (this.selectedObjects.length === 1) {
            this.showTransformControls(object);
        }
        
        console.log('Selected object:', object.userData.primitiveType || object.type);
    }
    
    deselectObject(object) {
        const index = this.selectedObjects.indexOf(object);
        if (index === -1) return;
        
        this.selectedObjects.splice(index, 1);
        this.highlightObject(object, false);
        
        // Hide transform controls if no objects selected
        if (this.selectedObjects.length === 0) {
            this.transformControls.visible = false;
        }
    }
    
    deselectAll() {
        this.selectedObjects.forEach(object => {
            this.highlightObject(object, false);
        });
        
        this.selectedObjects = [];
        this.transformControls.visible = false;
    }
    
    highlightObject(object, highlight) {
        if (!object.material) return;
        
        if (highlight) {
            // Store original emissive color
            object.userData.originalEmissive = object.material.emissive?.clone();
            
            if (object.material.emissive) {
                object.material.emissive.setHex(0x333333);
            }
        } else {
            // Restore original emissive color
            if (object.material.emissive && object.userData.originalEmissive) {
                object.material.emissive.copy(object.userData.originalEmissive);
            }
        }
    }
    
    showTransformControls(object) {
        this.transformControls.position.copy(object.position);
        this.transformControls.visible = true;
    }
    
    // === SCULPTING SYSTEM ===
    
    setupSculpting() {
        console.log('🎭 Setting up sculpting tools...');
        
        // Create sculpting brush indicator
        this.sculptBrush = this.createBrushIndicator();
        this.scene.add(this.sculptBrush);
        
        // Set default brush
        this.setBrush('standard');
    }
    
    createBrushIndicator() {
        const geometry = new THREE.SphereGeometry(this.settings.brushSize, 16, 16);
        const material = new THREE.MeshBasicMaterial({
            color: 0x00ffff,
            transparent: true,
            opacity: 0.3,
            wireframe: true
        });
        
        const brush = new THREE.Mesh(geometry, material);
        brush.visible = false;
        return brush;
    }
    
    setBrush(brushType) {
        const brush = this.brushLibrary.get(brushType);
        if (!brush) return;
        
        this.currentBrush = brush;
        console.log(`🖌️ Set brush to: ${brush.name}`);
    }
    
    sculptMesh(mesh, position, normal, strength) {
        if (!mesh.geometry.isBufferGeometry) return;
        
        const positionAttribute = mesh.geometry.attributes.position;
        const vertices = positionAttribute.array;
        
        // Find vertices within brush radius
        const brushRadius = this.settings.brushSize;
        const modifiedVertices = [];
        
        for (let i = 0; i < vertices.length; i += 3) {
            const vertex = new THREE.Vector3(
                vertices[i],
                vertices[i + 1],
                vertices[i + 2]
            );
            
            const distance = vertex.distanceTo(position);
            if (distance <= brushRadius) {
                const falloff = this.calculateBrushFalloff(distance, brushRadius);
                const displacement = normal.clone().multiplyScalar(strength * falloff);
                
                vertices[i] += displacement.x;
                vertices[i + 1] += displacement.y;
                vertices[i + 2] += displacement.z;
                
                modifiedVertices.push(i / 3);
            }
        }
        
        // Update geometry
        positionAttribute.needsUpdate = true;
        mesh.geometry.computeVertexNormals();
        
        console.log(`Sculpted ${modifiedVertices.length} vertices`);
    }
    
    calculateBrushFalloff(distance, radius) {
        const normalized = distance / radius;
        
        switch (this.currentBrush?.falloff) {
            case 'linear':
                return 1 - normalized;
            case 'smooth':
                return Math.cos(normalized * Math.PI * 0.5);
            case 'sharp':
                return normalized < 0.5 ? 1 : 0;
            default:
                return 1 - normalized * normalized;
        }
    }
    
    cleanupSculpting() {
        if (this.sculptBrush) {
            this.scene.remove(this.sculptBrush);
        }
    }
    
    // === PAINTING SYSTEM ===
    
    setupPainting() {
        console.log('🎨 Setting up painting tools...');
        
        // Create paint brush indicator
        this.paintBrush = this.createBrushIndicator();
        this.scene.add(this.paintBrush);
        
        // Setup paint canvas
        this.setupPaintCanvas();
    }
    
    setupPaintCanvas() {
        // Create canvas for texture painting
        this.paintCanvas = document.createElement('canvas');
        this.paintCanvas.width = 512;
        this.paintCanvas.height = 512;
        
        const ctx = this.paintCanvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, 512, 512);
        
        // Create texture from canvas
        this.paintTexture = new THREE.CanvasTexture(this.paintCanvas);
        this.paintMaterial = new THREE.MeshLambertMaterial({ map: this.paintTexture });
    }
    
    paintOnSurface(object, uv, color, brushSize) {
        if (!this.paintCanvas) return;
        
        const ctx = this.paintCanvas.getContext('2d');
        const x = uv.x * this.paintCanvas.width;
        const y = (1 - uv.y) * this.paintCanvas.height;
        
        // Create radial gradient for brush
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, brushSize);
        gradient.addColorStop(0, `rgb(${color.r * 255}, ${color.g * 255}, ${color.b * 255})`);
        gradient.addColorStop(1, 'transparent');
        
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(x, y, brushSize, 0, Math.PI * 2);
        ctx.fill();
        
        // Update texture
        this.paintTexture.needsUpdate = true;
        
        // Apply painted texture to object
        if (object.material && object.material !== this.paintMaterial) {
            object.material = this.paintMaterial;
        }
    }
    
    cleanupPainting() {
        if (this.paintBrush) {
            this.scene.remove(this.paintBrush);
        }
    }
    
    // === ANIMATION SYSTEM ===
    
    setupAnimation() {
        console.log('🎬 Setting up animation tools...');
        
        this.animationTimeline = {
            duration: 10, // seconds
            currentTime: 0,
            playing: false,
            keyframes: new Map()
        };
        
        this.animationClock.start();
    }
    
    createKeyframe(object, time, properties) {
        const keyframe = {
            time,
            object: object.uuid,
            properties: { ...properties }
        };
        
        if (!this.animationTimeline.keyframes.has(object.uuid)) {
            this.animationTimeline.keyframes.set(object.uuid, []);
        }
        
        this.animationTimeline.keyframes.get(object.uuid).push(keyframe);
        
        // Sort keyframes by time
        this.animationTimeline.keyframes.get(object.uuid).sort((a, b) => a.time - b.time);
        
        console.log(`Created keyframe at time ${time}s for object ${object.uuid}`);
    }
    
    playAnimation() {
        this.animationTimeline.playing = true;
        this.animationClock.start();
        console.log('▶️ Animation playing');
    }
    
    pauseAnimation() {
        this.animationTimeline.playing = false;
        console.log('⏸️ Animation paused');
    }
    
    updateAnimation() {
        if (!this.animationTimeline.playing) return;
        
        const currentTime = this.animationClock.getElapsedTime();
        
        // Loop animation
        if (currentTime >= this.animationTimeline.duration) {
            this.animationClock.start();
        }
        
        this.animationTimeline.currentTime = currentTime % this.animationTimeline.duration;
        
        // Apply keyframe animations
        this.animationTimeline.keyframes.forEach((keyframes, objectId) => {
            const object = this.scene.getObjectByProperty('uuid', objectId);
            if (!object) return;
            
            // Find surrounding keyframes
            for (let i = 0; i < keyframes.length - 1; i++) {
                const currentFrame = keyframes[i];
                const nextFrame = keyframes[i + 1];
                
                if (this.animationTimeline.currentTime >= currentFrame.time && 
                    this.animationTimeline.currentTime <= nextFrame.time) {
                    
                    // Interpolate between keyframes
                    const progress = (this.animationTimeline.currentTime - currentFrame.time) / 
                                   (nextFrame.time - currentFrame.time);
                    
                    this.interpolateProperties(object, currentFrame.properties, nextFrame.properties, progress);
                    break;
                }
            }
        });
    }
    
    interpolateProperties(object, fromProps, toProps, progress) {
        // Interpolate position
        if (fromProps.position && toProps.position) {
            object.position.lerpVectors(
                new THREE.Vector3().fromArray(fromProps.position),
                new THREE.Vector3().fromArray(toProps.position),
                progress
            );
        }
        
        // Interpolate rotation
        if (fromProps.rotation && toProps.rotation) {
            const fromQuat = new THREE.Quaternion().setFromEuler(
                new THREE.Euler().fromArray(fromProps.rotation)
            );
            const toQuat = new THREE.Quaternion().setFromEuler(
                new THREE.Euler().fromArray(toProps.rotation)
            );
            
            object.quaternion.slerpQuaternions(fromQuat, toQuat, progress);
        }
        
        // Interpolate scale
        if (fromProps.scale && toProps.scale) {
            object.scale.lerpVectors(
                new THREE.Vector3().fromArray(fromProps.scale),
                new THREE.Vector3().fromArray(toProps.scale),
                progress
            );
        }
    }
    
    cleanupAnimation() {
        if (this.animationTimeline) {
            this.animationTimeline.playing = false;
        }
    }
    
    // === HISTORY SYSTEM ===
    
    saveHistoryState(description) {
        // Remove any history after current index
        this.history = this.history.slice(0, this.historyIndex + 1);
        
        // Create state snapshot
        const state = {
            description,
            timestamp: Date.now(),
            objects: this.serializeScene()
        };
        
        this.history.push(state);
        this.historyIndex++;
        
        // Limit history size
        if (this.history.length > this.maxHistorySize) {
            this.history.shift();
            this.historyIndex--;
        }
        
        console.log(`💾 Saved to history: ${description}`);
    }
    
    undo() {
        if (this.historyIndex > 0) {
            this.historyIndex--;
            const state = this.history[this.historyIndex];
            this.restoreScene(state.objects);
            console.log(`↶ Undo: ${state.description}`);
            return true;
        }
        return false;
    }
    
    redo() {
        if (this.historyIndex < this.history.length - 1) {
            this.historyIndex++;
            const state = this.history[this.historyIndex];
            this.restoreScene(state.objects);
            console.log(`↷ Redo: ${state.description}`);
            return true;
        }
        return false;
    }
    
    serializeScene() {
        // Simplified scene serialization
        const objects = [];
        
        this.scene.traverse((child) => {
            if (child.userData.createdBy === 'CreativeTools') {
                objects.push({
                    uuid: child.uuid,
                    type: child.userData.primitiveType,
                    position: child.position.toArray(),
                    rotation: child.rotation.toArray(),
                    scale: child.scale.toArray(),
                    material: child.material?.color?.getHex() || 0x888888
                });
            }
        });
        
        return objects;
    }
    
    restoreScene(objects) {
        // Clear current creative objects
        const toRemove = [];
        this.scene.traverse((child) => {
            if (child.userData.createdBy === 'CreativeTools') {
                toRemove.push(child);
            }
        });
        toRemove.forEach(obj => this.scene.remove(obj));
        
        // Recreate objects
        objects.forEach(objData => {
            if (objData.type) {
                const mesh = this.createPrimitive(objData.type);
                if (mesh) {
                    mesh.position.fromArray(objData.position);
                    mesh.rotation.fromArray(objData.rotation);
                    mesh.scale.fromArray(objData.scale);
                    mesh.material.color.setHex(objData.material);
                }
            }
        });
    }
    
    // === UI HELPERS ===
    
    showPrimitiveMenu() {
        console.log('🔷 Showing primitive creation menu');
        // This would show a UI for selecting primitives to create
    }
    
    showMaterialEditor() {
        console.log('🌟 Opening material editor');
        // This would show a material editing interface
    }
    
    showLightingTools() {
        console.log('💡 Opening lighting tools');
        // This would show lighting manipulation tools
    }
    
    // === UPDATE AND INTERACTION ===
    
    update() {
        // Update animation system
        if (this.animationTimeline?.playing) {
            this.updateAnimation();
        }
        
        // Update brush indicators
        if (this.sculptBrush?.visible || this.paintBrush?.visible) {
            this.updateBrushPosition();
        }
    }
    
    updateBrushPosition() {
        // Update brush position based on cursor/controller position
        // This would be implemented based on input system
    }
    
    handleInteraction(intersection, interactionType) {
        const object = intersection.object;
        
        switch (this.toolMode) {
            case 'select':
                if (interactionType === 'click') {
                    if (this.selectedObjects.includes(object)) {
                        this.deselectObject(object);
                    } else {
                        this.selectObject(object);
                    }
                }
                break;
                
            case 'sculpt':
                if (interactionType === 'drag' && object.geometry) {
                    this.sculptMesh(
                        object,
                        intersection.point,
                        intersection.face.normal,
                        this.settings.brushStrength
                    );
                }
                break;
                
            case 'paint':
                if (interactionType === 'drag' && intersection.uv) {
                    this.paintOnSurface(
                        object,
                        intersection.uv,
                        this.settings.paintColor,
                        this.settings.brushSize * 20
                    );
                }
                break;
        }
    }
    
    // === UTILITY METHODS ===
    
    getToolInfo() {
        return {
            activeTool: this.activeTool,
            toolMode: this.toolMode,
            selectedObjects: this.selectedObjects.length,
            historySize: this.history.length,
            canUndo: this.historyIndex > 0,
            canRedo: this.historyIndex < this.history.length - 1
        };
    }
    
    exportScene() {
        const sceneData = this.serializeScene();
        const exportData = {
            version: '1.0',
            timestamp: Date.now(),
            objects: sceneData,
            settings: this.settings
        };
        
        const blob = new Blob([JSON.stringify(exportData, null, 2)], { 
            type: 'application/json' 
        });
        
        return blob;
    }
}

// Export for use in main application
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CreativeTools;
} else if (typeof window !== 'undefined') {
    window.CreativeTools = CreativeTools;
}