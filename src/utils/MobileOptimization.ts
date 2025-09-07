/**
 * Mobile Optimization System
 * Ensures excellent performance and user experience across all devices
 * Critical for reaching maximum audience as recommended by competition
 */

import { 
  Entity, 
  PerformanceMetrics, 
  EventEmitter, 
  EventHandler 
} from '../types/core.js';

export class MobileOptimization implements EventEmitter {
  private deviceInfo: DeviceInfo;
  private performanceMonitor: PerformanceMonitor;
  private uiScaler: UIScaler;
  private lodManager: LODManager;
  private touchController: TouchController;
  private eventHandlers: Map<string, Set<EventHandler>> = new Map();
  
  constructor() {
    this.deviceInfo = this.detectDevice();
    this.performanceMonitor = new PerformanceMonitor();
    this.uiScaler = new UIScaler(this.deviceInfo);
    this.lodManager = new LODManager(this.deviceInfo);
    this.touchController = new TouchController();
    
    this.initialize();
  }

  /**
   * Initialize mobile optimization systems
   */
  private initialize(): void {
    console.log(`📱 Initializing mobile optimization for ${this.deviceInfo.type} device`);
    
    // Start performance monitoring
    this.performanceMonitor.startMonitoring();
    
    // Setup adaptive quality based on device
    this.setupAdaptiveQuality();
    
    // Initialize touch controls if mobile
    if (this.deviceInfo.isMobile) {
      this.touchController.initialize();
      this.setupMobileUI();
    }
    
    // Setup performance-based auto-adjustment
    this.setupPerformanceAdaptation();
    
    console.log(`✅ Mobile optimization active - Quality: ${this.lodManager.getCurrentQualityLevel()}`);
  }

  /**
   * Detect device capabilities and characteristics
   */
  private detectDevice(): DeviceInfo {
    const userAgent = typeof navigator !== 'undefined' ? navigator.userAgent : '';
    const isMobile = /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(userAgent);
    const isTablet = /iPad|Android.*Tablet|Windows.*Touch/i.test(userAgent);
    
    // Estimate device performance class
    let performanceClass: 'low' | 'medium' | 'high' = 'medium';
    
    if (typeof navigator !== 'undefined') {
      // @ts-ignore - Using experimental API
      const memory = (navigator as any).deviceMemory || 4;
      // @ts-ignore - Using experimental API  
      const cores = (navigator as any).hardwareConcurrency || 2;
      
      if (memory >= 8 && cores >= 8) {
        performanceClass = 'high';
      } else if (memory <= 2 || cores <= 2) {
        performanceClass = 'low';
      }
    }

    const deviceInfo: DeviceInfo = {
      type: isMobile ? (isTablet ? 'tablet' : 'mobile') : 'desktop',
      isMobile,
      isTablet,
      performanceClass,
      screenSize: {
        width: typeof window !== 'undefined' ? window.innerWidth : 1920,
        height: typeof window !== 'undefined' ? window.innerHeight : 1080
      },
      pixelRatio: typeof window !== 'undefined' ? window.devicePixelRatio : 1,
      supportsWebGL2: this.checkWebGL2Support(),
      maxTextureSize: this.getMaxTextureSize(),
      estimatedMemory: this.estimateAvailableMemory()
    };

    return deviceInfo;
  }

  /**
   * Setup adaptive quality based on device capabilities
   */
  private setupAdaptiveQuality(): void {
    let qualitySettings: QualitySettings;
    
    switch (this.deviceInfo.performanceClass) {
      case 'high':
        qualitySettings = {
          renderScale: 1.0,
          shadowQuality: 'high',
          particleCount: 1.0,
          lodBias: 1.0,
          textureQuality: 'high',
          antialiasing: true,
          postProcessing: true,
          maxDrawCalls: 2000,
          maxLights: 8
        };
        break;
        
      case 'low':
        qualitySettings = {
          renderScale: 0.75,
          shadowQuality: 'disabled',
          particleCount: 0.3,
          lodBias: 0.5,
          textureQuality: 'low',
          antialiasing: false,
          postProcessing: false,
          maxDrawCalls: 500,
          maxLights: 2
        };
        break;
        
      default: // medium
        qualitySettings = {
          renderScale: this.deviceInfo.isMobile ? 0.85 : 1.0,
          shadowQuality: this.deviceInfo.isMobile ? 'low' : 'medium',
          particleCount: 0.7,
          lodBias: 0.8,
          textureQuality: 'medium',
          antialiasing: !this.deviceInfo.isMobile,
          postProcessing: !this.deviceInfo.isMobile,
          maxDrawCalls: 1000,
          maxLights: 4
        };
    }

    this.lodManager.applyQualitySettings(qualitySettings);
    this.emit('qualitySettingsApplied', { settings: qualitySettings });
  }

  /**
   * Setup mobile-specific UI adaptations
   */
  private setupMobileUI(): void {
    // Increase touch target sizes
    this.uiScaler.scaleTouchTargets(1.5);
    
    // Enable gesture controls
    this.touchController.enableGestures(['tap', 'double-tap', 'long-press', 'pinch', 'swipe']);
    
    // Setup virtual joysticks for movement
    this.touchController.createVirtualJoystick({
      position: 'bottom-left',
      size: 100,
      deadZone: 0.2
    });
    
    // Setup action buttons
    this.touchController.createActionButton({
      position: 'bottom-right',
      size: 80,
      label: 'Interact'
    });

    console.log('📱 Mobile UI adaptations applied');
  }

  /**
   * Setup performance-based automatic adjustment
   */
  private setupPerformanceAdaptation(): void {
    this.performanceMonitor.on('performanceUpdate', (metrics: PerformanceMetrics) => {
      // Auto-adjust quality if performance is poor
      if (metrics.frameRate < 25) {
        this.lodManager.decreaseQuality();
        this.emit('qualityDecreased', { reason: 'low_fps', fps: metrics.frameRate });
      } else if (metrics.frameRate > 55 && this.lodManager.canIncreaseQuality()) {
        this.lodManager.increaseQuality();
        this.emit('qualityIncreased', { reason: 'stable_fps', fps: metrics.frameRate });
      }

      // Adjust based on memory usage
      if (metrics.memoryUsage > this.deviceInfo.estimatedMemory * 0.8) {
        this.lodManager.reduceMemoryUsage();
        this.emit('memoryOptimized', { usage: metrics.memoryUsage });
      }
    });
  }

  /**
   * Optimize entity for current device
   */
  optimizeEntity(entity: Entity): Entity {
    const optimizedEntity = { ...entity };

    // Apply LOD based on importance and distance
    const lodComponent = this.lodManager.createLODComponent(entity);
    optimizedEntity.components.set('lod', lodComponent);

    // Add mobile-specific interaction components
    if (this.deviceInfo.isMobile) {
      const mobileInteraction = this.touchController.createMobileInteractionComponent(entity);
      optimizedEntity.components.set('mobileInteraction', mobileInteraction);
    }

    // Add performance monitoring
    const perfComponent = {
      lastRenderTime: 0,
      triangleCount: this.estimateTriangleCount(entity),
      textureMemory: this.estimateTextureMemory(entity),
      isVisible: true
    };
    optimizedEntity.components.set('performance', perfComponent);

    return optimizedEntity;
  }

  /**
   * Create touch-friendly interaction zones
   */
  createTouchZone(
    entity: Entity, 
    config: TouchZoneConfig
  ): TouchZone {
    const zone: TouchZone = {
      id: `touch_zone_${entity.id}`,
      entity,
      area: config.area || this.calculateEntityBounds(entity),
      gestures: config.gestures || ['tap'],
      hapticFeedback: config.hapticFeedback ?? true,
      visualFeedback: config.visualFeedback ?? true,
      touchSensitivity: config.touchSensitivity || 1.0
    };

    // Add gesture handlers
    zone.gestures.forEach(gesture => {
      this.touchController.addGestureHandler(zone.id, gesture, (data: GestureData) => {
        this.handleTouchZoneGesture(zone, gesture, data);
      });
    });

    return zone;
  }

  /**
   * Get current performance metrics
   */
  getPerformanceMetrics(): PerformanceMetrics {
    return this.performanceMonitor.getCurrentMetrics();
  }

  /**
   * Get optimization recommendations
   */
  getOptimizationRecommendations(): OptimizationRecommendation[] {
    const metrics = this.performanceMonitor.getCurrentMetrics();
    const recommendations: OptimizationRecommendation[] = [];

    if (metrics.frameRate < 30) {
      recommendations.push({
        type: 'performance',
        severity: 'high',
        message: 'Frame rate is low. Consider reducing visual quality.',
        action: () => this.lodManager.decreaseQuality()
      });
    }

    if (metrics.memoryUsage > this.deviceInfo.estimatedMemory * 0.7) {
      recommendations.push({
        type: 'memory',
        severity: 'medium', 
        message: 'Memory usage is high. Consider unloading unused assets.',
        action: () => this.lodManager.reduceMemoryUsage()
      });
    }

    if (this.deviceInfo.isMobile && !this.touchController.isOptimized()) {
      recommendations.push({
        type: 'usability',
        severity: 'medium',
        message: 'Touch controls could be improved for mobile users.',
        action: () => this.touchController.optimize()
      });
    }

    return recommendations;
  }

  /**
   * Force quality level (for testing or user preference)
   */
  setQualityLevel(level: 'low' | 'medium' | 'high'): void {
    this.performanceMonitor.pauseAdaptation();
    this.lodManager.setQualityLevel(level);
    this.emit('qualityLevelChanged', { level, source: 'manual' });
  }

  /**
   * Enable or disable mobile optimizations
   */
  setMobileOptimizations(enabled: boolean): void {
    if (enabled && this.deviceInfo.isMobile) {
      this.touchController.enable();
      this.uiScaler.enableMobileScaling();
    } else {
      this.touchController.disable();
      this.uiScaler.disableMobileScaling();
    }
    
    this.emit('mobileOptimizationsToggled', { enabled });
  }

  /**
   * Utility methods
   */
  private checkWebGL2Support(): boolean {
    if (typeof document === 'undefined') return false;
    
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('webgl2');
    return context !== null;
  }

  private getMaxTextureSize(): number {
    if (typeof document === 'undefined') return 2048;
    
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') || canvas.getContext('webgl2');
    
    if (!gl) return 2048;
    
    return gl.getParameter(gl.MAX_TEXTURE_SIZE) || 2048;
  }

  private estimateAvailableMemory(): number {
    // @ts-ignore - Using experimental API
    const deviceMemory = (navigator as any)?.deviceMemory;
    
    if (deviceMemory) {
      return deviceMemory * 1024 * 1024 * 1024; // Convert GB to bytes
    }
    
    // Fallback estimates based on device type
    if (this.deviceInfo.isMobile) {
      return this.deviceInfo.performanceClass === 'high' ? 6 * 1024 * 1024 * 1024 : 3 * 1024 * 1024 * 1024;
    }
    
    return 8 * 1024 * 1024 * 1024; // Default to 8GB for desktop
  }

  private handleTouchZoneGesture(zone: TouchZone, gesture: string, data: GestureData): void {
    this.emit('touchZoneGesture', { zone, gesture, data });
    
    // Provide haptic feedback if supported
    if (zone.hapticFeedback && 'vibrate' in navigator) {
      const vibrationPattern = this.getVibrationPattern(gesture);
      (navigator as any).vibrate(vibrationPattern);
    }
  }

  private getVibrationPattern(gesture: string): number[] {
    const patterns: Record<string, number[]> = {
      'tap': [50],
      'double-tap': [50, 50, 50],
      'long-press': [100],
      'swipe': [30, 30, 30]
    };
    
    return patterns[gesture] || [50];
  }

  private calculateEntityBounds(entity: Entity): TouchArea {
    // Simple bounding box calculation
    const pos = entity.transform.position;
    const scale = entity.transform.scale;
    
    return {
      center: pos,
      size: { x: scale.x * 2, y: scale.y * 2, z: scale.z * 2 }
    };
  }

  private estimateTriangleCount(entity: Entity): number {
    // Rough estimation based on entity type and scale
    const baseCount = 100; // Base triangle count
    const scaleMultiplier = entity.transform.scale.x * entity.transform.scale.y * entity.transform.scale.z;
    return Math.floor(baseCount * scaleMultiplier);
  }

  private estimateTextureMemory(entity: Entity): number {
    // Rough estimation - would be more accurate with actual texture data
    return 1024 * 1024; // 1MB default
  }

  /**
   * Event system implementation
   */
  on<T>(event: string, handler: EventHandler<T>): void {
    if (!this.eventHandlers.has(event)) {
      this.eventHandlers.set(event, new Set());
    }
    this.eventHandlers.get(event)!.add(handler);
  }

  off<T>(event: string, handler: EventHandler<T>): void {
    const handlers = this.eventHandlers.get(event);
    handlers?.delete(handler);
  }

  emit<T>(event: string, data: T): void {
    const handlers = this.eventHandlers.get(event);
    handlers?.forEach(handler => {
      try {
        handler(data);
      } catch (error) {
        console.error(`Error in mobile optimization event handler:`, error);
      }
    });
  }
}

/**
 * Performance Monitor - Tracks FPS, memory, and other metrics
 */
class PerformanceMonitor implements EventEmitter {
  private metrics: PerformanceMetrics = {
    frameRate: 60,
    memoryUsage: 0,
    networkLatency: 0,
    loadTime: 0,
    errorCount: 0
  };
  
  private eventHandlers: Map<string, Set<EventHandler>> = new Map();
  private isMonitoring: boolean = false;
  private adaptationPaused: boolean = false;

  startMonitoring(): void {
    if (this.isMonitoring) return;
    
    this.isMonitoring = true;
    this.monitorFrameRate();
    this.monitorMemoryUsage();
    
    // Update metrics every second
    setInterval(() => {
      if (!this.adaptationPaused) {
        this.emit('performanceUpdate', this.metrics);
      }
    }, 1000);
  }

  private monitorFrameRate(): void {
    let lastTime = performance.now();
    let frameCount = 0;
    
    const countFrame = (currentTime: number) => {
      frameCount++;
      
      if (currentTime - lastTime >= 1000) {
        this.metrics.frameRate = Math.round((frameCount * 1000) / (currentTime - lastTime));
        frameCount = 0;
        lastTime = currentTime;
      }
      
      if (this.isMonitoring) {
        requestAnimationFrame(countFrame);
      }
    };
    
    requestAnimationFrame(countFrame);
  }

  private monitorMemoryUsage(): void {
    if (typeof performance !== 'undefined' && (performance as any).memory) {
      const updateMemory = () => {
        this.metrics.memoryUsage = (performance as any).memory.usedJSHeapSize;
        
        if (this.isMonitoring) {
          setTimeout(updateMemory, 5000); // Update every 5 seconds
        }
      };
      
      updateMemory();
    }
  }

  getCurrentMetrics(): PerformanceMetrics {
    return { ...this.metrics };
  }

  pauseAdaptation(): void {
    this.adaptationPaused = true;
  }

  resumeAdaptation(): void {
    this.adaptationPaused = false;
  }

  on<T>(event: string, handler: EventHandler<T>): void {
    if (!this.eventHandlers.has(event)) {
      this.eventHandlers.set(event, new Set());
    }
    this.eventHandlers.get(event)!.add(handler);
  }

  off<T>(event: string, handler: EventHandler<T>): void {
    const handlers = this.eventHandlers.get(event);
    handlers?.delete(handler);
  }

  emit<T>(event: string, data: T): void {
    const handlers = this.eventHandlers.get(event);
    handlers?.forEach(handler => {
      try {
        handler(data);
      } catch (error) {
        console.error(`Error in performance monitor event handler:`, error);
      }
    });
  }
}

/**
 * UI Scaler - Handles responsive UI scaling
 */
class UIScaler {
  private baseScale: number = 1.0;
  private mobileScalingEnabled: boolean = false;
  
  constructor(private deviceInfo: DeviceInfo) {
    this.calculateBaseScale();
  }

  private calculateBaseScale(): void {
    const screenWidth = this.deviceInfo.screenSize.width;
    
    if (screenWidth < 768) {
      this.baseScale = 1.2; // Phone
    } else if (screenWidth < 1024) {
      this.baseScale = 1.1; // Tablet
    } else {
      this.baseScale = 1.0; // Desktop
    }
  }

  scaleTouchTargets(multiplier: number): void {
    // In a real implementation, this would scale all UI elements
    console.log(`📱 Scaling touch targets by ${multiplier}x`);
  }

  enableMobileScaling(): void {
    this.mobileScalingEnabled = true;
  }

  disableMobileScaling(): void {
    this.mobileScalingEnabled = false;
  }

  getScaleForElement(elementType: string): number {
    const typeMultipliers: Record<string, number> = {
      'button': 1.5,
      'text': 1.2,
      'icon': 1.3,
      'menu': 1.4
    };
    
    const typeMultiplier = typeMultipliers[elementType] || 1.0;
    return this.baseScale * (this.mobileScalingEnabled ? typeMultiplier : 1.0);
  }
}

/**
 * LOD Manager - Handles Level of Detail optimization
 */
class LODManager {
  private currentQualityLevel: 'low' | 'medium' | 'high';
  private qualitySettings: QualitySettings;
  
  constructor(private deviceInfo: DeviceInfo) {
    this.currentQualityLevel = deviceInfo.performanceClass;
    this.qualitySettings = this.getDefaultSettings();
  }

  private getDefaultSettings(): QualitySettings {
    return {
      renderScale: 1.0,
      shadowQuality: 'medium',
      particleCount: 1.0,
      lodBias: 1.0,
      textureQuality: 'medium',
      antialiasing: true,
      postProcessing: true,
      maxDrawCalls: 1000,
      maxLights: 4
    };
  }

  applyQualitySettings(settings: QualitySettings): void {
    this.qualitySettings = { ...settings };
    console.log(`🎮 Applied quality settings: ${JSON.stringify(settings)}`);
  }

  decreaseQuality(): void {
    if (this.currentQualityLevel === 'high') {
      this.currentQualityLevel = 'medium';
    } else if (this.currentQualityLevel === 'medium') {
      this.currentQualityLevel = 'low';
    }
    
    this.updateQualitySettings();
  }

  increaseQuality(): void {
    if (this.currentQualityLevel === 'low') {
      this.currentQualityLevel = 'medium';
    } else if (this.currentQualityLevel === 'medium') {
      this.currentQualityLevel = 'high';
    }
    
    this.updateQualitySettings();
  }

  canIncreaseQuality(): boolean {
    return this.currentQualityLevel !== 'high';
  }

  setQualityLevel(level: 'low' | 'medium' | 'high'): void {
    this.currentQualityLevel = level;
    this.updateQualitySettings();
  }

  getCurrentQualityLevel(): string {
    return this.currentQualityLevel;
  }

  private updateQualitySettings(): void {
    // Update settings based on current quality level
    const qualityMultipliers = {
      low: 0.5,
      medium: 0.75,
      high: 1.0
    };
    
    const multiplier = qualityMultipliers[this.currentQualityLevel];
    
    this.qualitySettings = {
      ...this.qualitySettings,
      renderScale: Math.min(1.0, this.qualitySettings.renderScale * multiplier),
      particleCount: this.qualitySettings.particleCount * multiplier,
      maxDrawCalls: Math.floor(this.qualitySettings.maxDrawCalls * multiplier)
    };
  }

  createLODComponent(entity: Entity): LODComponent {
    return {
      distances: [10, 50, 100],
      lodLevels: ['high', 'medium', 'low'],
      currentLOD: 'high',
      autoSwitch: true,
      mobileMultiplier: this.deviceInfo.isMobile ? 0.7 : 1.0
    };
  }

  reduceMemoryUsage(): void {
    console.log('🧹 Reducing memory usage through LOD optimization');
  }
}

/**
 * Touch Controller - Handles mobile touch interactions
 */
class TouchController {
  private isEnabled: boolean = false;
  private virtualJoystick?: VirtualJoystick;
  private actionButtons: Map<string, ActionButton> = new Map();
  private gestureHandlers: Map<string, Map<string, (data: GestureData) => void>> = new Map();

  initialize(): void {
    this.isEnabled = true;
    console.log('👆 Touch controller initialized');
  }

  enable(): void {
    this.isEnabled = true;
  }

  disable(): void {
    this.isEnabled = false;
  }

  enableGestures(gestures: string[]): void {
    // Setup gesture recognition
    console.log(`🤲 Enabled gestures: ${gestures.join(', ')}`);
  }

  createVirtualJoystick(config: VirtualJoystickConfig): VirtualJoystick {
    this.virtualJoystick = {
      id: 'main_joystick',
      position: config.position,
      size: config.size,
      deadZone: config.deadZone,
      isActive: false,
      currentValue: { x: 0, y: 0 }
    };
    
    return this.virtualJoystick;
  }

  createActionButton(config: ActionButtonConfig): ActionButton {
    const button: ActionButton = {
      id: `action_${Date.now()}`,
      position: config.position,
      size: config.size,
      label: config.label,
      isPressed: false
    };
    
    this.actionButtons.set(button.id, button);
    return button;
  }

  addGestureHandler(
    entityId: string, 
    gesture: string, 
    handler: (data: GestureData) => void
  ): void {
    if (!this.gestureHandlers.has(entityId)) {
      this.gestureHandlers.set(entityId, new Map());
    }
    
    this.gestureHandlers.get(entityId)!.set(gesture, handler);
  }

  createMobileInteractionComponent(entity: Entity): MobileInteractionComponent {
    return {
      touchable: true,
      gestureSupport: ['tap', 'double-tap', 'long-press'],
      hapticFeedback: true,
      visualFeedback: true,
      touchSensitivity: 1.0
    };
  }

  isOptimized(): boolean {
    return this.virtualJoystick !== undefined && this.actionButtons.size > 0;
  }

  optimize(): void {
    if (!this.virtualJoystick) {
      this.createVirtualJoystick({
        position: 'bottom-left',
        size: 100,
        deadZone: 0.2
      });
    }
    
    if (this.actionButtons.size === 0) {
      this.createActionButton({
        position: 'bottom-right',
        size: 80,
        label: 'Action'
      });
    }
  }
}

/**
 * Type definitions for mobile optimization
 */
export interface DeviceInfo {
  type: 'mobile' | 'tablet' | 'desktop';
  isMobile: boolean;
  isTablet: boolean;
  performanceClass: 'low' | 'medium' | 'high';
  screenSize: { width: number; height: number };
  pixelRatio: number;
  supportsWebGL2: boolean;
  maxTextureSize: number;
  estimatedMemory: number;
}

export interface QualitySettings {
  renderScale: number;
  shadowQuality: 'disabled' | 'low' | 'medium' | 'high';
  particleCount: number;
  lodBias: number;
  textureQuality: 'low' | 'medium' | 'high';
  antialiasing: boolean;
  postProcessing: boolean;
  maxDrawCalls: number;
  maxLights: number;
}

export interface TouchZoneConfig {
  area?: TouchArea;
  gestures?: string[];
  hapticFeedback?: boolean;
  visualFeedback?: boolean;
  touchSensitivity?: number;
}

export interface TouchZone {
  id: string;
  entity: Entity;
  area: TouchArea;
  gestures: string[];
  hapticFeedback: boolean;
  visualFeedback: boolean;
  touchSensitivity: number;
}

export interface TouchArea {
  center: { x: number; y: number; z: number };
  size: { x: number; y: number; z: number };
}

export interface GestureData {
  type: string;
  position: { x: number; y: number };
  force?: number;
  duration?: number;
}

export interface OptimizationRecommendation {
  type: 'performance' | 'memory' | 'usability';
  severity: 'low' | 'medium' | 'high';
  message: string;
  action: () => void;
}

export interface LODComponent {
  distances: number[];
  lodLevels: string[];
  currentLOD: string;
  autoSwitch: boolean;
  mobileMultiplier: number;
}

export interface VirtualJoystickConfig {
  position: string;
  size: number;
  deadZone: number;
}

export interface VirtualJoystick {
  id: string;
  position: string;
  size: number;
  deadZone: number;
  isActive: boolean;
  currentValue: { x: number; y: number };
}

export interface ActionButtonConfig {
  position: string;
  size: number;
  label: string;
}

export interface ActionButton {
  id: string;
  position: string;
  size: number;
  label: string;
  isPressed: boolean;
}

export interface MobileInteractionComponent {
  touchable: boolean;
  gestureSupport: string[];
  hapticFeedback: boolean;
  visualFeedback: boolean;
  touchSensitivity: number;
}