/**
 * Room Management System - Core of the Creator's Toolkit Hub
 * Handles room loading, unloading, customization, and state management
 * Designed for maximum modularity and remix-ability
 */

import { 
  RoomTemplate, 
  RoomConfig, 
  Player, 
  ActivityType, 
  EventEmitter, 
  EventHandler,
  PerformanceMetrics 
} from '../types/core.js';

export class RoomManager implements EventEmitter {
  private rooms: Map<string, RoomTemplate> = new Map();
  private activeRooms: Map<string, RoomInstance> = new Map();
  private playerLocations: Map<string, string> = new Map();
  private eventHandlers: Map<string, Set<EventHandler>> = new Map();

  constructor(private performanceMonitor?: PerformanceMonitor) {
    this.initializeDefaultRooms();
  }

  /**
   * Register a new room template - allows for dynamic room creation
   * Perfect for remixable content where creators add their own rooms
   */
  registerRoom(template: RoomTemplate): void {
    if (this.rooms.has(template.id)) {
      console.warn(`Room ${template.id} already exists. Overwriting...`);
    }
    
    this.rooms.set(template.id, template);
    this.emit('roomRegistered', { roomId: template.id, template });
    
    console.log(`✅ Registered room: ${template.displayName} (${template.id})`);
  }

  /**
   * Load and activate a room instance
   * Handles dependencies and proper initialization
   */
  async loadRoom(roomId: string, config?: Partial<RoomConfig>): Promise<RoomInstance> {
    const startTime = performance.now();
    
    const template = this.rooms.get(roomId);
    if (!template) {
      throw new Error(`Room template ${roomId} not found`);
    }

    // Check dependencies
    for (const depId of template.dependencies) {
      if (!this.activeRooms.has(depId)) {
        await this.loadRoom(depId);
      }
    }

    // Create room instance
    const finalConfig = { ...template.config, ...config };
    const instance = new RoomInstance(template, finalConfig);
    
    try {
      await instance.initialize();
      this.activeRooms.set(roomId, instance);
      
      // Track performance
      const loadTime = performance.now() - startTime;
      this.performanceMonitor?.recordLoadTime(roomId, loadTime);
      
      this.emit('roomLoaded', { roomId, instance, loadTime });
      console.log(`🚀 Loaded room: ${template.displayName} in ${loadTime.toFixed(2)}ms`);
      
      return instance;
    } catch (error) {
      console.error(`❌ Failed to load room ${roomId}:`, error);
      throw error;
    }
  }

  /**
   * Unload and cleanup a room instance
   * Handles proper resource cleanup and player relocation
   */
  async unloadRoom(roomId: string): Promise<void> {
    const instance = this.activeRooms.get(roomId);
    if (!instance) {
      console.warn(`Room ${roomId} is not loaded`);
      return;
    }

    // Move players out of the room first
    const playersInRoom = Array.from(this.playerLocations.entries())
      .filter(([_, location]) => location === roomId)
      .map(([playerId]) => playerId);

    for (const playerId of playersInRoom) {
      await this.movePlayerToRoom(playerId, 'central-plaza');
    }

    // Cleanup the room
    try {
      await instance.cleanup();
      this.activeRooms.delete(roomId);
      this.emit('roomUnloaded', { roomId });
      console.log(`🗑️ Unloaded room: ${roomId}`);
    } catch (error) {
      console.error(`❌ Error unloading room ${roomId}:`, error);
    }
  }

  /**
   * Customize a room's configuration
   * Allows runtime modification of room properties
   */
  customizeRoom(roomId: string, config: Partial<RoomConfig>): void {
    const instance = this.activeRooms.get(roomId);
    if (!instance) {
      throw new Error(`Room ${roomId} is not loaded`);
    }

    instance.updateConfig(config);
    this.emit('roomCustomized', { roomId, config });
    console.log(`🎨 Customized room: ${roomId}`);
  }

  /**
   * Move a player to a specific room
   * Handles validation and cleanup
   */
  async movePlayerToRoom(playerId: string, roomId: string): Promise<void> {
    const targetRoom = this.activeRooms.get(roomId);
    if (!targetRoom) {
      throw new Error(`Target room ${roomId} is not loaded`);
    }

    const currentRoomId = this.playerLocations.get(playerId);
    
    // Remove from current room
    if (currentRoomId) {
      const currentRoom = this.activeRooms.get(currentRoomId);
      currentRoom?.removePlayer(playerId);
    }

    // Add to new room
    await targetRoom.addPlayer(playerId);
    this.playerLocations.set(playerId, roomId);
    
    this.emit('playerMoved', { playerId, fromRoom: currentRoomId, toRoom: roomId });
  }

  /**
   * Get all available room templates
   * Used for UI generation and room discovery
   */
  getAvailableRooms(): RoomTemplate[] {
    return Array.from(this.rooms.values());
  }

  /**
   * Get currently active room instances
   */
  getActiveRooms(): Map<string, RoomInstance> {
    return new Map(this.activeRooms);
  }

  /**
   * Get player's current location
   */
  getPlayerLocation(playerId: string): string | undefined {
    return this.playerLocations.get(playerId);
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
        console.error(`Error in event handler for ${event}:`, error);
      }
    });
  }

  /**
   * Initialize default room templates
   */
  private initializeDefaultRooms(): void {
    // These will be implemented in separate files
    const defaultRooms = [
      'central-plaza',
      'cooking-lab', 
      'music-studio',
      'art-gallery',
      'game-arena',
      'learning-center'
    ];

    // Placeholder registration - actual implementations come later
    defaultRooms.forEach(roomId => {
      const template: RoomTemplate = {
        id: roomId,
        displayName: roomId.split('-').map(word => 
          word.charAt(0).toUpperCase() + word.slice(1)
        ).join(' '),
        description: `${roomId} room template`,
        category: 'educational' as any,
        dependencies: roomId === 'central-plaza' ? [] : ['central-plaza'],
        setupFunction: () => console.log(`Setting up ${roomId}`),
        cleanupFunction: () => console.log(`Cleaning up ${roomId}`),
        config: {
          theme: 'default',
          maxPlayers: 8,
          allowEditing: true,
          customProperties: {}
        }
      };
      
      this.rooms.set(roomId, template);
    });
  }
}

/**
 * Room Instance - Represents an active room with state
 */
export class RoomInstance {
  private players: Set<string> = new Set();
  private entities: Map<string, any> = new Map();
  private initialized: boolean = false;

  constructor(
    public template: RoomTemplate,
    public config: RoomConfig
  ) {}

  async initialize(): Promise<void> {
    if (this.initialized) return;

    try {
      await this.template.setupFunction();
      this.initialized = true;
    } catch (error) {
      throw new Error(`Failed to initialize room ${this.template.id}: ${error}`);
    }
  }

  async cleanup(): Promise<void> {
    if (!this.initialized) return;

    try {
      await this.template.cleanupFunction();
      this.players.clear();
      this.entities.clear();
      this.initialized = false;
    } catch (error) {
      console.error(`Error during room cleanup:`, error);
    }
  }

  async addPlayer(playerId: string): Promise<void> {
    if (this.players.size >= this.config.maxPlayers) {
      throw new Error(`Room is full (${this.config.maxPlayers} players)`);
    }
    
    this.players.add(playerId);
  }

  removePlayer(playerId: string): void {
    this.players.delete(playerId);
  }

  updateConfig(newConfig: Partial<RoomConfig>): void {
    this.config = { ...this.config, ...newConfig };
  }

  getPlayerCount(): number {
    return this.players.size;
  }

  getPlayers(): Set<string> {
    return new Set(this.players);
  }
}

/**
 * Performance monitoring for rooms
 */
class PerformanceMonitor {
  private metrics: Map<string, PerformanceMetrics[]> = new Map();

  recordLoadTime(roomId: string, loadTime: number): void {
    if (!this.metrics.has(roomId)) {
      this.metrics.set(roomId, []);
    }
    
    const roomMetrics = this.metrics.get(roomId)!;
    roomMetrics.push({
      frameRate: 0, // Will be updated by frame monitor
      memoryUsage: (performance as any).memory?.usedJSHeapSize || 0,
      networkLatency: 0,
      loadTime,
      errorCount: 0
    });

    // Keep only last 100 metrics
    if (roomMetrics.length > 100) {
      roomMetrics.shift();
    }
  }

  getMetrics(roomId: string): PerformanceMetrics[] {
    return this.metrics.get(roomId) || [];
  }

  getAverageLoadTime(roomId: string): number {
    const metrics = this.getMetrics(roomId);
    if (metrics.length === 0) return 0;
    
    const totalLoadTime = metrics.reduce((sum, metric) => sum + metric.loadTime, 0);
    return totalLoadTime / metrics.length;
  }
}