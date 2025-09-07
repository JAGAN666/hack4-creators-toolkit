/**
 * Creator's Toolkit Hub - Main Application Entry Point
 * Open Source Champions Competition Entry
 * 
 * A modular, highly remixable world template serving as both
 * creative playground and educational resource for Horizon Worlds creators
 */

import { RoomManager } from './managers/RoomManager.js';
import { AssetSpawner } from './managers/AssetSpawner.js';
import { SocialManager } from './managers/SocialManager.js';
import { TutorialManager } from './managers/TutorialManager.js';
import { NavigationManager } from './managers/NavigationManager.js';
import { CookingLab } from './rooms/CookingLab.js';
import { CentralPlaza } from './rooms/CentralPlaza.js';
import { ArtGallery } from './rooms/ArtGallery.js';

/**
 * Main Creator's Toolkit Hub Application
 * Coordinates all systems and provides unified API for remixability
 */
export class CreatorsToolkitHub {
  private roomManager!: RoomManager;
  private assetSpawner!: AssetSpawner;
  private socialManager!: SocialManager;
  private tutorialManager!: TutorialManager;
  private navigationManager!: NavigationManager;
  private cookingLab!: CookingLab;
  private centralPlaza!: CentralPlaza;
  private artGallery!: ArtGallery;
  private isInitialized: boolean = false;

  constructor() {
    console.log('🚀 Initializing Creator\'s Toolkit Hub...');
    this.initializeManagers();
    this.setupIntegrations();
  }

  /**
   * Initialize all core managers
   * Modular architecture allows selective usage for remixing
   */
  private initializeManagers(): void {
    // Core systems
    this.roomManager = new RoomManager();
    this.assetSpawner = new AssetSpawner();
    this.socialManager = new SocialManager();
    this.tutorialManager = new TutorialManager();
    
    // Navigation system with dependencies
    this.navigationManager = new NavigationManager(this.roomManager, this.assetSpawner);
    
    // Specialized rooms
    this.cookingLab = new CookingLab(this.assetSpawner);
    this.centralPlaza = new CentralPlaza(this.assetSpawner, this.socialManager, this.navigationManager);
    this.artGallery = new ArtGallery(this.assetSpawner, this.socialManager);
  }

  /**
   * Setup system integrations and event handlers
   * Creates the seamless experience across all modules
   */
  private setupIntegrations(): void {
    // Register all room templates with room manager
    this.roomManager.registerRoom(this.centralPlaza.getRoomTemplate());
    this.roomManager.registerRoom(this.cookingLab.getRoomTemplate());
    this.roomManager.registerRoom(this.artGallery.getRoomTemplate());

    // Setup cross-manager event handling
    this.setupEventIntegrations();

    // Initialize default navigation
    this.setupDefaultNavigation();

    console.log('🔗 System integrations configured');
  }

  /**
   * Setup event handling between managers
   * Ensures cohesive behavior across the entire hub
   */
  private setupEventIntegrations(): void {
    // Room manager <-> Social manager integration
    this.roomManager.on('playerMoved', (data: any) => {
      // Update voice zones when players move
      this.socialManager.leaveAllVoiceZones(data.playerId);
    });

    // Tutorial manager <-> Room manager integration
    this.tutorialManager.on('tutorialCompleted', (data: any) => {
      // Track tutorial completions for analytics
      this.roomManager.emit('tutorialCompleted', data);
    });

    // Asset spawner <-> Social manager integration
    this.assetSpawner.on('assetSpawned', (data: any) => {
      // Broadcast asset spawning activities
      this.socialManager.broadcastActivity({
        type: 'asset_spawn' as any,
        playerId: data.entity.components.get('assetMetadata')?.creator || 'unknown',
        roomId: 'current', // Would get from context
        timestamp: Date.now(),
        data: { assetId: data.template.id, position: data.entity.transform.position }
      });
    });

    // Navigation <-> Tutorial integration
    this.navigationManager.on('teleportComplete', (data: any) => {
      // Auto-start room tutorials if available
      this.checkAndStartRoomTutorial(data.playerId, data.toRoom);
    });
  }

  /**
   * Setup default navigation structure
   * Creates the hub layout with portals and navigation elements
   */
  private setupDefaultNavigation(): void {
    // Central Plaza as main hub
    const centralPlazaPosition = { x: 0, y: 0, z: 0 };
    
    // Create portals from central plaza to all rooms
    const roomConnections = [
      { target: 'cooking-lab', position: { x: -10, y: 1, z: 0 } },
      { target: 'music-studio', position: { x: 10, y: 1, z: 0 } },
      { target: 'art-gallery', position: { x: 0, y: 1, z: -10 } },
      { target: 'game-arena', position: { x: 0, y: 1, z: 10 } },
      { target: 'learning-center', position: { x: -10, y: 1, z: 10 } }
    ];

    roomConnections.forEach(connection => {
      this.navigationManager.createPortal(
        'central-plaza',
        connection.target,
        connection.position,
        {
          showPreview: true,
          cooldown: 2000,
          displayName: this.formatRoomName(connection.target),
          description: `Enter the ${this.formatRoomName(connection.target)}`
        }
      );
    });

    // Create central navigation kiosk
    this.navigationManager.createNavigationUI(centralPlazaPosition, {
      displayMode: 'grid',
      showPreviews: true,
      showPlayerCounts: true,
      maxDisplayedRooms: 8
    });
  }

  /**
   * Auto-start room tutorial if available
   */
  private checkAndStartRoomTutorial(playerId: string, roomId: string): void {
    // Check if room has associated tutorial
    const tutorialId = `${roomId}-tutorial`;
    const availableTutorials = this.tutorialManager.getAvailableTutorials();
    
    const roomTutorial = availableTutorials.find(t => t.id === tutorialId);
    if (roomTutorial) {
      // Start tutorial for new visitors
      // In a real implementation, you'd check if player has completed it before
      setTimeout(() => {
        try {
          const player = { id: playerId, displayName: `Player_${playerId}` } as any;
          this.tutorialManager.startTutorial(tutorialId, player);
          console.log(`📚 Auto-started tutorial for ${roomId}: ${playerId}`);
        } catch (error) {
          console.log(`Tutorial auto-start skipped for ${playerId} in ${roomId}`);
        }
      }, 3000); // 3 second delay to let player settle in
    }
  }

  /**
   * Initialize the hub - main entry point
   * Call this to start the entire system
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) {
      console.warn('Hub already initialized');
      return;
    }

    try {
      // Load central plaza first
      await this.roomManager.loadRoom('central-plaza');
      
      // Pre-load high-traffic rooms for better performance
      const preloadRooms = ['cooking-lab', 'learning-center'];
      await Promise.all(
        preloadRooms.map(roomId => this.roomManager.loadRoom(roomId))
      );

      this.isInitialized = true;
      console.log('✅ Creator\'s Toolkit Hub initialized successfully!');
      
      // Display initialization stats
      this.displayInitializationStats();
      
    } catch (error) {
      console.error('❌ Hub initialization failed:', error);
      throw error;
    }
  }

  /**
   * Get manager instances for advanced usage
   * Allows creators to extend functionality by accessing core systems
   */
  getManagers() {
    return {
      roomManager: this.roomManager,
      assetSpawner: this.assetSpawner,
      socialManager: this.socialManager,
      tutorialManager: this.tutorialManager,
      navigationManager: this.navigationManager,
      cookingLab: this.cookingLab,
      centralPlaza: this.centralPlaza,
      artGallery: this.artGallery
    };
  }

  /**
   * Create custom room and integrate it into the hub
   * Core remixability feature - allows creators to add their own rooms
   */
  addCustomRoom(roomTemplate: any): void {
    this.roomManager.registerRoom(roomTemplate);
    
    // Auto-create portal from central plaza if requested
    if (roomTemplate.config.autoCreatePortal !== false) {
      const portalPosition = this.findAvailablePortalPosition();
      this.navigationManager.createPortal(
        'central-plaza',
        roomTemplate.id,
        portalPosition,
        {
          displayName: roomTemplate.displayName,
          description: roomTemplate.description
        }
      );
    }

    console.log(`🎨 Added custom room: ${roomTemplate.displayName}`);
  }

  /**
   * Export hub configuration for remixing
   * Allows creators to save and share their hub configurations
   */
  exportConfiguration(): HubConfiguration {
    return {
      version: '1.0.0',
      rooms: this.roomManager.getAvailableRooms().map(room => ({
        id: room.id,
        displayName: room.displayName,
        description: room.description,
        category: room.category,
        config: room.config
      })),
      assets: this.assetSpawner.getAvailableAssets().map(asset => ({
        id: asset.id,
        displayName: asset.displayName,
        category: asset.category,
        tags: asset.tags,
        remixable: asset.remixable
      })),
      tutorials: this.tutorialManager.getAvailableTutorials().map(tutorial => ({
        id: tutorial.id,
        title: tutorial.title,
        category: tutorial.category,
        estimatedTime: tutorial.estimatedTime
      })),
      exportTime: new Date().toISOString(),
      creator: 'Creator\'s Toolkit Hub'
    };
  }

  /**
   * Display initialization statistics
   */
  private displayInitializationStats(): void {
    const stats = {
      rooms: this.roomManager.getAvailableRooms().length,
      activeRooms: this.roomManager.getActiveRooms().size,
      assets: this.assetSpawner.getAvailableAssets().length,
      tutorials: this.tutorialManager.getAvailableTutorials().length
    };

    console.log(`
╔═══════════════════════════════════════╗
║        🏆 TOOLKIT HUB READY 🏆        ║
╠═══════════════════════════════════════╣
║ 📦 Available Rooms: ${stats.rooms.toString().padStart(2)} rooms        ║
║ 🟢 Active Rooms: ${stats.activeRooms.toString().padStart(2)} rooms           ║
║ 🎯 Interactive Assets: ${stats.assets.toString().padStart(2)} assets     ║
║ 📚 Tutorial Modules: ${stats.tutorials.toString().padStart(2)} tutorials    ║
╠═══════════════════════════════════════╣
║     Ready for Open Source Champions!  ║
╚═══════════════════════════════════════╝
    `);
  }

  /**
   * Utility methods
   */
  private formatRoomName(roomId: string): string {
    return roomId.split('-').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  }

  private findAvailablePortalPosition(): { x: number, y: number, z: number } {
    // Simple algorithm to find available portal position
    // In a real implementation, this would be more sophisticated
    const positions = [
      { x: -15, y: 1, z: 0 }, { x: 15, y: 1, z: 0 },
      { x: 0, y: 1, z: -15 }, { x: 0, y: 1, z: 15 },
      { x: -15, y: 1, z: -15 }, { x: 15, y: 1, z: 15 }
    ];
    
    return positions[Math.floor(Math.random() * positions.length)];
  }
}

/**
 * Export configuration interface
 */
export interface HubConfiguration {
  version: string;
  rooms: Array<{
    id: string;
    displayName: string;
    description: string;
    category: string;
    config: any;
  }>;
  assets: Array<{
    id: string;
    displayName: string;
    category: string;
    tags: string[];
    remixable: boolean;
  }>;
  tutorials: Array<{
    id: string;
    title: string;
    category: string;
    estimatedTime: string;
  }>;
  exportTime: string;
  creator: string;
}

/**
 * Initialize and export main hub instance
 * This is the main entry point for the entire application
 */
export const hub = new CreatorsToolkitHub();

// Auto-initialize when imported (can be disabled for testing)
if (typeof window !== 'undefined' || typeof global !== 'undefined') {
  hub.initialize().catch(console.error);
}

// Export all managers for advanced usage
export * from './managers/RoomManager.js';
export * from './managers/AssetSpawner.js';
export * from './managers/SocialManager.js';
export * from './managers/TutorialManager.js';
export * from './managers/NavigationManager.js';
export * from './rooms/CookingLab.js';
export * from './rooms/CentralPlaza.js';
export * from './rooms/ArtGallery.js';
export * from './utils/MobileOptimization.js';
export * from './types/core.js';