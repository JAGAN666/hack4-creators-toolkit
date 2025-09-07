/**
 * Navigation Manager - Portal System for Seamless Room Switching
 * Provides intuitive navigation between different areas of the toolkit hub
 * Core UX component that ties the entire experience together
 */

import { 
  Entity, 
  Vec3, 
  Transform, 
  Player, 
  EventEmitter, 
  EventHandler, 
  BoundingBox 
} from '../types/core.js';
import { RoomManager } from './RoomManager.js';
import { AssetSpawner } from './AssetSpawner.js';

export class NavigationManager implements EventEmitter {
  private portals: Map<string, Portal> = new Map();
  private teleportZones: Map<string, TeleportZone> = new Map();
  private playerLocations: Map<string, string> = new Map();
  private navigationUI: Map<string, NavigationUI> = new Map();
  private eventHandlers: Map<string, Set<EventHandler>> = new Map();
  
  constructor(
    private roomManager: RoomManager,
    private assetSpawner: AssetSpawner
  ) {
    this.setupNavigationSystem();
  }

  /**
   * Create a portal between two rooms
   * Visual and interactive gateway for room transitions
   */
  createPortal(
    sourceRoom: string, 
    targetRoom: string, 
    position: Vec3, 
    config?: PortalConfig
  ): Portal {
    const portalId = `portal_${sourceRoom}_to_${targetRoom}`;
    
    const portal: Portal = {
      id: portalId,
      sourceRoom,
      targetRoom,
      position,
      isActive: true,
      visualStyle: config?.visualStyle || 'default',
      requiresPermission: config?.requiresPermission || false,
      cooldown: config?.cooldown || 1000,
      lastUsed: new Map(),
      metadata: {
        displayName: config?.displayName || `Portal to ${targetRoom}`,
        description: config?.description || `Travel to ${targetRoom}`,
        previewImage: config?.previewImage
      }
    };

    // Create portal entity
    const portalEntity = this.assetSpawner.spawnAsset('portal-gateway', position, {
      interactive: true,
      properties: {
        portalId: portalId,
        targetRoom: targetRoom,
        glowColor: this.getRoomColor(targetRoom),
        particleEffect: config?.visualStyle || 'swirl'
      }
    });

    // Add portal logic component
    portalEntity.components.set('portalLogic', {
      onPlayerEnter: (playerId: string) => this.handlePortalEntry(portalId, playerId),
      onPlayerExit: (playerId: string) => this.handlePortalExit(portalId, playerId),
      isActive: () => portal.isActive,
      getCooldownRemaining: (playerId: string) => this.getCooldownRemaining(portalId, playerId)
    });

    // Add visual effects
    this.setupPortalVisuals(portalEntity, portal);

    // Add preview screen
    if (config?.showPreview !== false) {
      this.createPortalPreview(portal, portalEntity);
    }

    this.portals.set(portalId, portal);
    this.emit('portalCreated', { portal, entity: portalEntity });

    console.log(`🌀 Created portal: ${sourceRoom} → ${targetRoom}`);
    return portal;
  }

  /**
   * Create teleport zones for instant travel
   * Alternative navigation method for quick access
   */
  createTeleportZone(
    roomId: string, 
    area: BoundingBox, 
    destinations: TeleportDestination[]
  ): TeleportZone {
    const zoneId = `teleport_${roomId}_${Date.now()}`;
    
    const zone: TeleportZone = {
      id: zoneId,
      roomId,
      area,
      destinations,
      isActive: true,
      playersInZone: new Set()
    };

    // Create teleport platform
    const platformPosition: Vec3 = {
      x: (area.min.x + area.max.x) / 2,
      y: area.min.y,
      z: (area.min.z + area.max.z) / 2
    };

    const platform = this.assetSpawner.spawnAsset('teleport-platform', platformPosition, {
      interactive: true,
      properties: {
        zoneId,
        destinations: destinations.map(d => d.roomId),
        activeRadius: this.calculateBoundingBoxRadius(area)
      }
    });

    // Add teleport logic
    platform.components.set('teleportLogic', {
      onPlayerEnter: (playerId: string) => this.handleTeleportZoneEntry(zoneId, playerId),
      onPlayerExit: (playerId: string) => this.handleTeleportZoneExit(zoneId, playerId),
      onDestinationSelect: (playerId: string, destinationId: string) => 
        this.executeTeleport(playerId, destinationId)
    });

    this.teleportZones.set(zoneId, zone);
    this.emit('teleportZoneCreated', { zone, platform });

    console.log(`⚡ Created teleport zone: ${zoneId} with ${destinations.length} destinations`);
    return zone;
  }

  /**
   * Handle portal entry with validation and effects
   */
  private async handlePortalEntry(portalId: string, playerId: string): Promise<void> {
    const portal = this.portals.get(portalId);
    if (!portal || !portal.isActive) return;

    // Check cooldown
    const cooldownRemaining = this.getCooldownRemaining(portalId, playerId);
    if (cooldownRemaining > 0) {
      this.emit('portalCooldown', { 
        portalId, 
        playerId, 
        remainingTime: cooldownRemaining 
      });
      return;
    }

    // Check permissions
    if (portal.requiresPermission) {
      const hasPermission = await this.checkTeleportPermission(playerId, portal.targetRoom);
      if (!hasPermission) {
        this.emit('portalPermissionDenied', { portalId, playerId, targetRoom: portal.targetRoom });
        return;
      }
    }

    // Execute teleport
    await this.executeTeleport(playerId, portal.targetRoom, portalId);
    
    // Update cooldown
    portal.lastUsed.set(playerId, Date.now());
  }

  /**
   * Execute teleportation with transition effects
   */
  private async executeTeleport(
    playerId: string, 
    targetRoom: string, 
    portalId?: string
  ): Promise<void> {
    try {
      const currentRoom = this.playerLocations.get(playerId);
      
      // Pre-teleport effects
      this.emit('teleportStart', { playerId, currentRoom, targetRoom, portalId });
      
      // Load target room if needed
      const roomInstance = await this.roomManager.loadRoom(targetRoom);
      
      // Move player
      await this.roomManager.movePlayerToRoom(playerId, targetRoom);
      this.playerLocations.set(playerId, targetRoom);
      
      // Post-teleport effects
      this.emit('teleportComplete', { 
        playerId, 
        fromRoom: currentRoom, 
        toRoom: targetRoom, 
        portalId 
      });

      console.log(`🚀 Teleported ${playerId}: ${currentRoom} → ${targetRoom}`);
      
    } catch (error) {
      this.emit('teleportError', { playerId, targetRoom, error: error });
      console.error(`❌ Teleport failed:`, error);
    }
  }

  /**
   * Create navigation UI for room overview
   */
  createNavigationUI(position: Vec3, config?: NavigationUIConfig): Entity {
    const uiId = `nav_ui_${Date.now()}`;
    
    const navigationUI = this.assetSpawner.spawnAsset('navigation-kiosk', position, {
      interactive: true,
      properties: {
        displayMode: config?.displayMode || 'grid',
        showRoomPreviews: config?.showPreviews ?? true,
        showPlayerCounts: config?.showPlayerCounts ?? true,
        allowRoomCreation: config?.allowRoomCreation ?? false,
        maxDisplayedRooms: config?.maxDisplayedRooms || 12
      }
    });

    // Add UI logic
    navigationUI.components.set('navigationLogic', {
      onRoomSelect: (playerId: string, roomId: string) => {
        this.executeTeleport(playerId, roomId);
      },
      onRoomPreview: (playerId: string, roomId: string) => {
        this.showRoomPreview(playerId, roomId);
      },
      getRoomData: () => this.generateRoomData(),
      getPlayerLocation: (playerId: string) => this.playerLocations.get(playerId)
    });

    // Add room filter capabilities
    navigationUI.components.set('roomFilters', {
      categories: ['physics', 'audio', 'visual', 'social', 'educational', 'games'],
      sortOptions: ['name', 'popularity', 'recent', 'difficulty'],
      searchFunction: (query: string) => this.searchRooms(query)
    });

    this.navigationUI.set(uiId, {
      id: uiId,
      entity: navigationUI,
      config: config || {},
      lastUpdate: Date.now()
    });

    console.log(`🗺️ Created navigation UI: ${uiId}`);
    return navigationUI;
  }

  /**
   * Create room preview system
   */
  private createPortalPreview(portal: Portal, portalEntity: Entity): void {
    const previewPosition: Vec3 = {
      x: portal.position.x,
      y: portal.position.y + 2,
      z: portal.position.z
    };

    const previewScreen = this.assetSpawner.spawnAsset('preview-screen', previewPosition, {
      interactive: true,
      properties: {
        targetRoom: portal.targetRoom,
        previewType: 'live', // or 'static'
        updateInterval: 5000,
        showPlayerCount: true,
        showRoomStatus: true
      }
    });

    previewScreen.components.set('previewLogic', {
      updatePreview: () => this.updateRoomPreview(portal.targetRoom),
      onPreviewClick: (playerId: string) => this.showDetailedPreview(playerId, portal.targetRoom)
    });

    portalEntity.components.set('linkedPreview', previewScreen.id);
  }

  /**
   * Setup navigation breadcrumbs for user orientation
   */
  createBreadcrumbTrail(playerId: string): Entity {
    const breadcrumbEntity = this.assetSpawner.spawnAsset('breadcrumb-trail', 
      { x: 0, y: 5, z: 0 }, {
      properties: {
        playerId,
        maxBreadcrumbs: 5,
        showTimeStamps: true,
        allowBacktrack: true
      }
    });

    breadcrumbEntity.components.set('breadcrumbLogic', {
      addBreadcrumb: (roomId: string) => this.addBreadcrumb(playerId, roomId),
      goBack: (steps: number = 1) => this.navigateBack(playerId, steps),
      clearTrail: () => this.clearBreadcrumbs(playerId)
    });

    return breadcrumbEntity;
  }

  /**
   * Get room data for UI display
   */
  private generateRoomData(): RoomDisplayData[] {
    const availableRooms = this.roomManager.getAvailableRooms();
    const activeRooms = this.roomManager.getActiveRooms();

    return availableRooms.map(room => ({
      id: room.id,
      displayName: room.displayName,
      description: room.description,
      category: room.category,
      isActive: activeRooms.has(room.id),
      playerCount: activeRooms.get(room.id)?.getPlayerCount() || 0,
      maxPlayers: room.config.maxPlayers,
      previewImage: room.previewImage,
      difficulty: this.estimateRoomDifficulty(room),
      features: this.extractRoomFeatures(room)
    }));
  }

  /**
   * Search rooms by query
   */
  private searchRooms(query: string): RoomDisplayData[] {
    const allRooms = this.generateRoomData();
    const lowerQuery = query.toLowerCase();
    
    return allRooms.filter(room => 
      room.displayName.toLowerCase().includes(lowerQuery) ||
      room.description.toLowerCase().includes(lowerQuery) ||
      room.category.toLowerCase().includes(lowerQuery) ||
      room.features.some(feature => feature.toLowerCase().includes(lowerQuery))
    );
  }

  /**
   * Utility methods
   */
  private getRoomColor(roomId: string): string {
    const colorMap: Record<string, string> = {
      'central-plaza': '#4A90E2',
      'cooking-lab': '#E94B3C',
      'music-studio': '#9013FE',
      'art-gallery': '#FF6F00',
      'game-arena': '#00C853',
      'learning-center': '#FFB300'
    };
    
    return colorMap[roomId] || '#757575';
  }

  private getCooldownRemaining(portalId: string, playerId: string): number {
    const portal = this.portals.get(portalId);
    if (!portal) return 0;

    const lastUsed = portal.lastUsed.get(playerId);
    if (!lastUsed) return 0;

    const elapsed = Date.now() - lastUsed;
    return Math.max(0, portal.cooldown - elapsed);
  }

  private async checkTeleportPermission(playerId: string, targetRoom: string): Promise<boolean> {
    // In a real implementation, check player permissions
    return true; // Simplified for demo
  }

  private calculateBoundingBoxRadius(box: BoundingBox): number {
    const dx = box.max.x - box.min.x;
    const dz = box.max.z - box.min.z;
    return Math.sqrt(dx * dx + dz * dz) / 2;
  }

  private setupPortalVisuals(portalEntity: Entity, portal: Portal): void {
    // Add visual components based on portal style
    portalEntity.components.set('visualEffects', {
      particleSystem: {
        type: 'swirl',
        color: this.getRoomColor(portal.targetRoom),
        intensity: portal.isActive ? 1.0 : 0.3,
        speed: 'medium'
      },
      lighting: {
        type: 'rim',
        color: this.getRoomColor(portal.targetRoom),
        intensity: 0.8,
        pulsing: true
      },
      sound: {
        ambientLoop: 'portal_hum.wav',
        activationSound: 'portal_activate.wav',
        volume: 0.3
      }
    });
  }

  private setupNavigationSystem(): void {
    // Listen to room manager events
    this.roomManager.on('playerMoved', (data: any) => {
      this.playerLocations.set(data.playerId, data.toRoom);
      this.updateNavigationState(data.playerId);
    });

    console.log('🧭 Navigation system initialized');
  }

  private updateNavigationState(playerId: string): void {
    // Update breadcrumbs, UI state, etc.
    this.emit('navigationStateUpdated', { playerId });
  }

  private estimateRoomDifficulty(room: any): 'beginner' | 'intermediate' | 'advanced' {
    // Simple heuristic based on room features
    const complexFeatures = ['physics', 'collaboration', 'tutorial'];
    const matchingFeatures = complexFeatures.filter(feature => 
      room.description.toLowerCase().includes(feature)
    ).length;
    
    if (matchingFeatures >= 2) return 'advanced';
    if (matchingFeatures >= 1) return 'intermediate';
    return 'beginner';
  }

  private extractRoomFeatures(room: any): string[] {
    const features: string[] = [];
    const description = room.description.toLowerCase();
    
    if (description.includes('physics')) features.push('Physics');
    if (description.includes('collaborative')) features.push('Multiplayer');
    if (description.includes('tutorial')) features.push('Educational');
    if (description.includes('interactive')) features.push('Interactive');
    if (description.includes('audio')) features.push('Audio');
    
    return features;
  }

  private handlePortalExit(portalId: string, playerId: string): void {
    this.emit('portalExit', { portalId, playerId });
  }

  private handleTeleportZoneEntry(zoneId: string, playerId: string): void {
    const zone = this.teleportZones.get(zoneId);
    if (zone) {
      zone.playersInZone.add(playerId);
      this.emit('teleportZoneEntered', { zoneId, playerId });
    }
  }

  private handleTeleportZoneExit(zoneId: string, playerId: string): void {
    const zone = this.teleportZones.get(zoneId);
    if (zone) {
      zone.playersInZone.delete(playerId);
      this.emit('teleportZoneExited', { zoneId, playerId });
    }
  }

  private showRoomPreview(playerId: string, roomId: string): void {
    this.emit('roomPreviewRequested', { playerId, roomId });
  }

  private updateRoomPreview(roomId: string): any {
    // Generate preview data for room
    return { roomId, timestamp: Date.now() };
  }

  private showDetailedPreview(playerId: string, roomId: string): void {
    this.emit('detailedPreviewRequested', { playerId, roomId });
  }

  private addBreadcrumb(playerId: string, roomId: string): void {
    // Track navigation history
    this.emit('breadcrumbAdded', { playerId, roomId });
  }

  private navigateBack(playerId: string, steps: number): void {
    // Navigate backwards through history
    this.emit('navigateBack', { playerId, steps });
  }

  private clearBreadcrumbs(playerId: string): void {
    this.emit('breadcrumbsCleared', { playerId });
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
}

/**
 * Navigation-related interfaces
 */
export interface Portal {
  id: string;
  sourceRoom: string;
  targetRoom: string;
  position: Vec3;
  isActive: boolean;
  visualStyle: string;
  requiresPermission: boolean;
  cooldown: number;
  lastUsed: Map<string, number>;
  metadata: {
    displayName: string;
    description: string;
    previewImage?: string;
  };
}

export interface PortalConfig {
  visualStyle?: string;
  requiresPermission?: boolean;
  cooldown?: number;
  displayName?: string;
  description?: string;
  previewImage?: string;
  showPreview?: boolean;
}

export interface TeleportZone {
  id: string;
  roomId: string;
  area: BoundingBox;
  destinations: TeleportDestination[];
  isActive: boolean;
  playersInZone: Set<string>;
}

export interface TeleportDestination {
  roomId: string;
  displayName: string;
  description?: string;
  icon?: string;
  requiresPermission?: boolean;
}

export interface NavigationUI {
  id: string;
  entity: Entity;
  config: NavigationUIConfig;
  lastUpdate: number;
}

export interface NavigationUIConfig {
  displayMode?: 'grid' | 'list' | 'carousel';
  showPreviews?: boolean;
  showPlayerCounts?: boolean;
  allowRoomCreation?: boolean;
  maxDisplayedRooms?: number;
}

export interface RoomDisplayData {
  id: string;
  displayName: string;
  description: string;
  category: string;
  isActive: boolean;
  playerCount: number;
  maxPlayers: number;
  previewImage?: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  features: string[];
}