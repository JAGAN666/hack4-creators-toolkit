/**
 * XR Manager Module
 * Handles WebXR AR/VR functionality with hand tracking and room-scale support
 */

class XRManager {
    constructor(renderer, camera, scene) {
        this.renderer = renderer;
        this.camera = camera;
        this.scene = scene;
        
        // XR Session management
        this.xrSession = null;
        this.currentMode = 'desktop'; // desktop, vr, ar
        this.isXRSupported = false;
        this.xrModes = {
            vr: false,
            ar: false
        };
        
        // Controllers and hands
        this.controllers = [];
        this.hands = [];
        this.controllerModels = [];
        
        // Room-scale tracking
        this.roomBounds = null;
        this.playSpace = null;
        
        // AR-specific
        this.hitTestSource = null;
        this.arHitPoints = [];
        this.arObjects = [];
        
        // Hand tracking
        this.handModels = [];
        this.handTracking = {
            enabled: false,
            confidence: 0,
            joints: {}
        };
        
        this.init();
    }
    
    async init() {
        console.log('🥽 Initializing XR Manager...');
        
        // Check WebXR support
        await this.checkXRSupport();
        
        // Setup XR renderer
        this.setupXRRenderer();
        
        // Setup controllers
        this.setupControllers();
        
        // Setup hand tracking
        await this.setupHandTracking();
        
        console.log('✅ XR Manager initialized');
        console.log(`VR Support: ${this.xrModes.vr}, AR Support: ${this.xrModes.ar}`);
    }
    
    async checkXRSupport() {
        if (!navigator.xr) {
            console.warn('WebXR not supported in this browser');
            this.updateXRStatus('Not Supported');
            return;
        }
        
        try {
            // Check VR support
            this.xrModes.vr = await navigator.xr.isSessionSupported('immersive-vr');
            
            // Check AR support
            this.xrModes.ar = await navigator.xr.isSessionSupported('immersive-ar');
            
            this.isXRSupported = this.xrModes.vr || this.xrModes.ar;
            
            // Update UI
            this.updateXRStatus(`VR: ${this.xrModes.vr ? '✅' : '❌'} AR: ${this.xrModes.ar ? '✅' : '❌'}`);
            
            // Enable/disable mode buttons
            this.updateModeButtons();
            
        } catch (error) {
            console.error('Error checking XR support:', error);
            this.updateXRStatus('Check Failed');
        }
    }
    
    updateXRStatus(status) {
        const statusElement = document.getElementById('xr-status');
        if (statusElement) {
            statusElement.textContent = status;
        }
    }
    
    updateModeButtons() {
        const vrButton = document.getElementById('vr-mode');
        const arButton = document.getElementById('ar-mode');
        
        if (vrButton) {
            vrButton.disabled = !this.xrModes.vr;
            vrButton.style.opacity = this.xrModes.vr ? '1' : '0.5';
        }
        
        if (arButton) {
            arButton.disabled = !this.xrModes.ar;
            arButton.style.opacity = this.xrModes.ar ? '1' : '0.5';
        }
    }
    
    setupXRRenderer() {
        // Enable XR in renderer
        this.renderer.xr.enabled = true;
        this.renderer.xr.setReferenceSpaceType('local-floor');
        
        // Handle session start/end
        this.renderer.xr.addEventListener('sessionstart', () => {
            console.log('✅ XR session started');
            this.onXRSessionStart();
        });
        
        this.renderer.xr.addEventListener('sessionend', () => {
            console.log('🔚 XR session ended');
            this.onXRSessionEnd();
        });
    }
    
    setupControllers() {
        // Setup up to 2 controllers (left/right hand)
        for (let i = 0; i < 2; i++) {
            // Create controller
            const controller = this.renderer.xr.getController(i);
            controller.addEventListener('selectstart', (event) => this.onControllerSelect(event, i, 'start'));
            controller.addEventListener('selectend', (event) => this.onControllerSelect(event, i, 'end'));
            controller.addEventListener('squeezestart', (event) => this.onControllerSqueeze(event, i, 'start'));
            controller.addEventListener('squeezeend', (event) => this.onControllerSqueeze(event, i, 'end'));
            
            this.scene.add(controller);
            this.controllers.push(controller);
            
            // Create controller grip (for model)
            const controllerGrip = this.renderer.xr.getControllerGrip(i);
            this.scene.add(controllerGrip);
            
            // Add visual ray for pointing
            const line = this.createControllerRay();
            controller.add(line);
            
            // Add controller model placeholder
            const controllerModel = this.createControllerModel(i);
            controllerGrip.add(controllerModel);
            this.controllerModels.push(controllerModel);
        }
    }
    
    createControllerRay() {
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0, 0, -5], 3));
        
        const material = new THREE.LineBasicMaterial({
            color: 0x00ffff,
            transparent: true,
            opacity: 0.7
        });
        
        return new THREE.Line(geometry, material);
    }
    
    createControllerModel(index) {
        // Create a simple controller representation
        const group = new THREE.Group();
        
        // Controller body
        const bodyGeometry = new THREE.CylinderGeometry(0.02, 0.03, 0.15, 8);
        const bodyMaterial = new THREE.MeshLambertMaterial({ color: 0x333333 });
        const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
        group.add(body);
        
        // Buttons
        const buttonGeometry = new THREE.SphereGeometry(0.01, 6, 6);
        const buttonMaterial = new THREE.MeshLambertMaterial({ color: 0x666666 });
        
        for (let i = 0; i < 3; i++) {
            const button = new THREE.Mesh(buttonGeometry, buttonMaterial);
            button.position.set((i - 1) * 0.02, 0.05, 0.03);
            group.add(button);
        }
        
        // Trigger
        const triggerGeometry = new THREE.BoxGeometry(0.03, 0.01, 0.04);
        const trigger = new THREE.Mesh(triggerGeometry, buttonMaterial);
        trigger.position.set(0, -0.03, 0.02);
        group.add(trigger);
        
        return group;
    }
    
    async setupHandTracking() {
        // Setup hand tracking for each hand
        for (let i = 0; i < 2; i++) {
            try {
                const hand = this.renderer.xr.getHand(i);
                
                // Create hand model
                const handModel = this.createHandModel(i);
                hand.add(handModel);
                
                this.scene.add(hand);
                this.hands.push(hand);
                this.handModels.push(handModel);
                
                // Hand tracking events
                hand.addEventListener('pinchstart', (event) => this.onHandPinch(event, i, 'start'));
                hand.addEventListener('pinchend', (event) => this.onHandPinch(event, i, 'end'));
                
            } catch (error) {
                console.warn(`Hand tracking setup failed for hand ${i}:`, error);
            }
        }
        
        console.log('✅ Hand tracking setup complete');
    }
    
    createHandModel(handIndex) {
        const group = new THREE.Group();
        
        // Palm
        const palmGeometry = new THREE.SphereGeometry(0.03, 8, 8);
        const palmMaterial = new THREE.MeshLambertMaterial({ 
            color: 0xfdbcb4,
            transparent: true,
            opacity: 0.8 
        });
        const palm = new THREE.Mesh(palmGeometry, palmMaterial);
        group.add(palm);
        
        // Fingers (simplified)
        const fingerGeometry = new THREE.CylinderGeometry(0.008, 0.008, 0.04, 6);
        const fingerMaterial = new THREE.MeshLambertMaterial({ 
            color: 0xfdbcb4,
            transparent: true,
            opacity: 0.8 
        });
        
        for (let i = 0; i < 5; i++) {
            const finger = new THREE.Mesh(fingerGeometry, fingerMaterial);
            finger.position.set((i - 2) * 0.015, 0.02, 0.02);
            finger.rotation.x = Math.PI / 6;
            group.add(finger);
        }
        
        return group;
    }
    
    // === XR SESSION MANAGEMENT ===
    
    async startVRSession() {
        if (!this.xrModes.vr) {
            console.warn('VR not supported');
            return;
        }
        
        try {
            const sessionInit = {
                requiredFeatures: ['local-floor'],
                optionalFeatures: ['hand-tracking', 'bounded-floor']
            };
            
            this.xrSession = await navigator.xr.requestSession('immersive-vr', sessionInit);
            this.renderer.xr.setSession(this.xrSession);
            
            this.currentMode = 'vr';
            console.log('✅ VR session started');
            
        } catch (error) {
            console.error('Failed to start VR session:', error);
            alert('Failed to start VR session. Make sure your VR headset is connected.');
        }
    }
    
    async startARSession() {
        if (!this.xrModes.ar) {
            console.warn('AR not supported');
            return;
        }
        
        try {
            const sessionInit = {
                requiredFeatures: ['local-floor'],
                optionalFeatures: ['hit-test', 'dom-overlay', 'hand-tracking', 'light-estimation']
            };
            
            this.xrSession = await navigator.xr.requestSession('immersive-ar', sessionInit);
            this.renderer.xr.setSession(this.xrSession);
            
            // Setup AR-specific features
            await this.setupARFeatures();
            
            this.currentMode = 'ar';
            console.log('✅ AR session started');
            
        } catch (error) {
            console.error('Failed to start AR session:', error);
            alert('Failed to start AR session. AR may not be supported on this device.');
        }
    }
    
    async setupARFeatures() {
        if (!this.xrSession) return;
        
        try {
            // Setup hit testing
            const referenceSpace = this.renderer.xr.getReferenceSpace();
            this.hitTestSource = await this.xrSession.requestHitTestSource({ space: referenceSpace });
            
            console.log('✅ AR hit testing enabled');
        } catch (error) {
            console.warn('AR hit testing not available:', error);
        }
        
        // Setup light estimation
        try {
            // Request light probe
            if ('requestLightProbe' in this.xrSession) {
                this.lightProbe = await this.xrSession.requestLightProbe();
                console.log('✅ AR light estimation enabled');
            }
        } catch (error) {
            console.warn('AR light estimation not available:', error);
        }
    }
    
    endXRSession() {
        if (this.xrSession) {
            this.xrSession.end();
        }
    }
    
    onXRSessionStart() {
        // Hide desktop UI elements that interfere with XR
        const uiElements = ['ui-overlay', 'mode-selector', 'performance-stats', 'scene-selector'];
        uiElements.forEach(id => {
            const element = document.getElementById(id);
            if (element) {
                element.style.opacity = '0.3';
            }
        });
        
        // Update camera settings for XR
        this.setupXRCamera();
        
        // Initialize room-scale tracking
        if (this.currentMode === 'vr') {
            this.setupRoomScale();
        }
    }
    
    onXRSessionEnd() {
        // Restore desktop UI
        const uiElements = ['ui-overlay', 'mode-selector', 'performance-stats', 'scene-selector'];
        uiElements.forEach(id => {
            const element = document.getElementById(id);
            if (element) {
                element.style.opacity = '1';
            }
        });
        
        // Reset mode
        this.currentMode = 'desktop';
        this.xrSession = null;
        
        // Update mode buttons
        document.querySelectorAll('.mode-button').forEach(btn => btn.classList.remove('active'));
        document.getElementById('desktop-mode').classList.add('active');
        
        console.log('🔚 XR session ended, returned to desktop mode');
    }
    
    setupXRCamera() {
        // XR camera settings are handled automatically by WebXR
        // But we can adjust some rendering parameters
        this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    }
    
    setupRoomScale() {
        // Get reference space bounds if available
        const refSpace = this.renderer.xr.getReferenceSpace();
        if (refSpace && refSpace.boundsGeometry) {
            this.roomBounds = refSpace.boundsGeometry;
            this.visualizePlaySpace();
        }
    }
    
    visualizePlaySpace() {
        if (!this.roomBounds) return;
        
        // Create play area boundary visualization
        const points = [];
        this.roomBounds.forEach(point => {
            points.push(new THREE.Vector3(point.x, 0, point.z));
        });
        
        // Close the loop
        points.push(points[0]);
        
        const geometry = new THREE.BufferGeometry().setFromPoints(points);
        const material = new THREE.LineBasicMaterial({ 
            color: 0x00ff00,
            transparent: true,
            opacity: 0.5 
        });
        
        this.playSpace = new THREE.Line(geometry, material);
        this.scene.add(this.playSpace);
    }
    
    // === CONTROLLER EVENTS ===
    
    onControllerSelect(event, controllerIndex, phase) {
        console.log(`Controller ${controllerIndex} select ${phase}`);
        
        if (phase === 'start') {
            // Perform raycast for interaction
            const controller = this.controllers[controllerIndex];
            const intersections = this.performControllerRaycast(controller);
            
            if (intersections.length > 0) {
                const intersection = intersections[0];
                this.handleObjectInteraction(intersection, 'select', controller);
            }
            
            // AR object placement
            if (this.currentMode === 'ar') {
                this.placeObjectInAR(controller);
            }
        }
    }
    
    onControllerSqueeze(event, controllerIndex, phase) {
        console.log(`Controller ${controllerIndex} squeeze ${phase}`);
        
        if (phase === 'start') {
            const controller = this.controllers[controllerIndex];
            const intersections = this.performControllerRaycast(controller);
            
            if (intersections.length > 0) {
                const intersection = intersections[0];
                this.handleObjectInteraction(intersection, 'grab', controller);
            }
        }
    }
    
    onHandPinch(event, handIndex, phase) {
        console.log(`Hand ${handIndex} pinch ${phase}`);
        this.handTracking.enabled = true;
        
        if (phase === 'start') {
            // Perform hand interaction
            const hand = this.hands[handIndex];
            const intersections = this.performHandRaycast(hand);
            
            if (intersections.length > 0) {
                const intersection = intersections[0];
                this.handleObjectInteraction(intersection, 'pinch', hand);
            }
        }
    }
    
    performControllerRaycast(controller) {
        // Create raycaster from controller
        const tempMatrix = new THREE.Matrix4();
        tempMatrix.identity().extractRotation(controller.matrixWorld);
        
        const raycaster = new THREE.Raycaster();
        raycaster.ray.origin.setFromMatrixPosition(controller.matrixWorld);
        raycaster.ray.direction.set(0, 0, -1).applyMatrix4(tempMatrix);
        
        return raycaster.intersectObjects(this.scene.children, true);
    }
    
    performHandRaycast(hand) {
        // Simplified hand raycast (would use actual joint positions in real implementation)
        const raycaster = new THREE.Raycaster();
        raycaster.ray.origin.setFromMatrixPosition(hand.matrixWorld);
        raycaster.ray.direction.set(0, 0, -1);
        
        return raycaster.intersectObjects(this.scene.children, true);
    }
    
    handleObjectInteraction(intersection, interactionType, source) {
        const object = intersection.object;
        console.log(`${interactionType} interaction with:`, object.name || object.type);
        
        // Handle different interaction types
        switch (interactionType) {
            case 'select':
                this.selectObject(object, intersection.point);
                break;
            case 'grab':
                this.grabObject(object, source);
                break;
            case 'pinch':
                this.pinchObject(object, source);
                break;
        }
        
        // Visual feedback
        this.showInteractionFeedback(intersection.point, interactionType);
    }
    
    selectObject(object, point) {
        // Change object color to indicate selection
        if (object.material) {
            object.userData.originalColor = object.material.color.clone();
            object.material.color.setHex(0x00ff00);
            
            // Reset color after delay
            setTimeout(() => {
                if (object.userData.originalColor) {
                    object.material.color.copy(object.userData.originalColor);
                }
            }, 500);
        }
    }
    
    grabObject(object, controller) {
        // Attach object to controller
        if (!object.userData.isGrabbed) {
            object.userData.isGrabbed = true;
            object.userData.originalParent = object.parent;
            controller.attach(object);
            
            console.log('Object grabbed');
        }
    }
    
    pinchObject(object, hand) {
        // Similar to grab but with different visual feedback
        this.selectObject(object);
    }
    
    showInteractionFeedback(point, type) {
        // Create visual feedback at interaction point
        const geometry = new THREE.SphereGeometry(0.02, 8, 8);
        const material = new THREE.MeshBasicMaterial({ 
            color: type === 'select' ? 0x00ff00 : type === 'grab' ? 0xff0000 : 0x0000ff,
            transparent: true,
            opacity: 0.8
        });
        
        const feedback = new THREE.Mesh(geometry, material);
        feedback.position.copy(point);
        this.scene.add(feedback);
        
        // Animate and remove
        const startScale = feedback.scale.x;
        const animate = () => {
            feedback.scale.multiplyScalar(1.1);
            feedback.material.opacity *= 0.95;
            
            if (feedback.material.opacity > 0.1) {
                requestAnimationFrame(animate);
            } else {
                this.scene.remove(feedback);
            }
        };
        animate();
    }
    
    // === AR FUNCTIONALITY ===
    
    async placeObjectInAR(controller) {
        if (!this.hitTestSource || this.currentMode !== 'ar') return;
        
        // Perform hit test
        const frame = this.renderer.xr.getFrame();
        const hitTestResults = frame.getHitTestResults(this.hitTestSource);
        
        if (hitTestResults.length > 0) {
            const hit = hitTestResults[0];
            const pose = hit.getPose(this.renderer.xr.getReferenceSpace());
            
            // Create and place object
            const object = this.createARObject();
            object.position.setFromMatrixPosition(new THREE.Matrix4().fromArray(pose.transform.matrix));
            
            this.scene.add(object);
            this.arObjects.push(object);
            
            console.log('Object placed in AR at:', object.position);
        }
    }
    
    createARObject() {
        // Create a simple object for AR placement
        const geometry = new THREE.BoxGeometry(0.1, 0.1, 0.1);
        const material = new THREE.MeshLambertMaterial({ 
            color: Math.random() * 0xffffff 
        });
        const object = new THREE.Mesh(geometry, material);
        object.castShadow = true;
        object.receiveShadow = true;
        
        return object;
    }
    
    // === UPDATE METHODS ===
    
    update(frame) {
        if (!this.xrSession || !frame) return;
        
        // Update controller models
        this.updateControllers();
        
        // Update hand tracking
        if (this.handTracking.enabled) {
            this.updateHandTracking(frame);
        }
        
        // Update AR features
        if (this.currentMode === 'ar') {
            this.updateAR(frame);
        }
    }
    
    updateControllers() {
        this.controllers.forEach((controller, index) => {
            if (controller.userData.grabbed) {
                // Handle grabbed object physics/constraints
            }
        });
    }
    
    updateHandTracking(frame) {
        this.hands.forEach((hand, index) => {
            if (hand.joints && hand.joints.size > 0) {
                this.handTracking.confidence = 1.0;
                
                // Update hand model based on joint positions
                const handModel = this.handModels[index];
                if (handModel) {
                    // Update finger positions based on joint data
                    // (Simplified - real implementation would map all joints)
                }
            } else {
                this.handTracking.confidence = 0.0;
            }
        });
    }
    
    updateAR(frame) {
        // Update hit test visualization
        if (this.hitTestSource) {
            const hitTestResults = frame.getHitTestResults(this.hitTestSource);
            // Update AR cursor or indicators
        }
        
        // Update light estimation
        if (this.lightProbe) {
            // Apply estimated lighting to scene
        }
    }
    
    // === UTILITY METHODS ===
    
    getCurrentMode() {
        return this.currentMode;
    }
    
    isInXR() {
        return this.currentMode !== 'desktop';
    }
    
    getControllerCount() {
        return this.controllers.length;
    }
    
    isHandTrackingActive() {
        return this.handTracking.enabled && this.handTracking.confidence > 0.5;
    }
}

// Export for use in main application
if (typeof module !== 'undefined' && module.exports) {
    module.exports = XRManager;
} else if (typeof window !== 'undefined') {
    window.XRManager = XRManager;
}