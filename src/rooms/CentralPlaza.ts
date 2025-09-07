/**
 * Central Plaza - The Heart of the Creator's Toolkit Hub
 * Main social and navigation hub connecting all experiences
 * Showcases community creations and provides onboarding
 */

import { 
  RoomTemplate, 
  RoomCategory, 
  Entity, 
  Vec3, 
  Player, 
  EventEmitter, 
  EventHandler,
  VoiceZone 
} from '../types/core.js';
import { AssetSpawner } from '../managers/AssetSpawner.js';
import { SocialManager } from '../managers/SocialManager.js';
import { NavigationManager } from '../managers/NavigationManager.js';

export class CentralPlaza implements EventEmitter {
  private eventHandlers: Map<string, Set<EventHandler>> = new Map();
  private informationKiosks: Map<string, InformationKiosk> = new Map();
  private showcaseAreas: Map<string, ShowcaseArea> = new Map();
  private socialGatheringSpots: Map<string, SocialSpot> = new Map();
  private creatorWall: CreatorWall;
  
  constructor(
    private assetSpawner: AssetSpawner,
    private socialManager: SocialManager,
    private navigationManager: NavigationManager
  ) {
    this.creatorWall = this.createCreatorWall();
  }

  /**
   * Get the room template for Central Plaza
   */
  getRoomTemplate(): RoomTemplate {
    return {
      id: 'central-plaza',
      displayName: 'Central Plaza',
      description: 'The heart of the Creator\'s Toolkit Hub - your gateway to all experiences',
      category: RoomCategory.SOCIAL,
      dependencies: [],
      setupFunction: () => this.setupRoom(),
      cleanupFunction: () => this.cleanupRoom(),
      config: {
        theme: 'modern-plaza',
        maxPlayers: 50,
        allowEditing: true,
        customProperties: {
          welcomeNewPlayers: true,
          showCommunityStats: true,
          enableCreatorRecognition: true,
          autoStartTutorials: false
        }
      },
      previewImage: 'assets/central-plaza-preview.png',
      tutorialSteps: [
        {
          id: 'explore-kiosks',
          title: 'Discover Information Kiosks',
          description: 'Visit the information kiosks to learn about available rooms and features',
          validation: (data: any) => data.kiosksVisited >= 2
        },
        {
          id: 'use-portal',
          title: 'Travel to Another Room',
          description: 'Use a portal to visit one of the specialized rooms',
          validation: (data: any) => data.roomsVisited >= 1
        }
      ]
    };
  }

  /**
   * Setup the central plaza room
   */
  setupRoom(): void {
    console.log('🏛️ Setting up Central Plaza...');
    
    // Create central fountain/landmark
    this.createCentralLandmark();
    
    // Setup information kiosks around the plaza
    this.createInformationKiosks();
    
    // Create asset showcase areas
    this.createAssetShowcases();
    
    // Setup social gathering areas
    this.createSocialGatheringAreas();
    
    // Create creator spotlight wall
    this.setupCreatorSpotlight();
    
    // Add welcome and onboarding system
    this.setupWelcomeSystem();
    
    this.emit('roomSetup', { roomId: 'central-plaza' });
  }

  /**
   * Create central landmark - the focal point of the plaza
   */
  private createCentralLandmark(): void {
    const centerPosition: Vec3 = { x: 0, y: 0, z: 0 };
    
    const fountain = this.assetSpawner.spawnAsset('central-fountain', centerPosition, {
      interactive: true,
      properties: {
        particleEffect: 'water-fountain',
        lightColor: '#4A90E2',
        soundEffect: 'gentle-water',
        inspirationalQuotes: [
          'Creativity is intelligence having fun',
          'Build together, learn together, grow together',
          'Every expert was once a beginner',
          'Your next great idea is just one experiment away'
        ]
      }
    });

    // Add interactive elements to the fountain
    fountain.components.set('interactiveFeatures', {
      onApproach: (playerId: string) => {
        this.displayWelcomeMessage(playerId);
      },
      onInteract: (playerId: string) => {
        this.showRandomInspiration(playerId);
      },
      onLongInteract: (playerId: string) => {
        this.showCommunityStats(playerId);
      }
    });

    // Add floating holographic displays around fountain
    const displayPositions = [
      { x: 3, y: 2, z: 0 }, { x: -3, y: 2, z: 0 },
      { x: 0, y: 2, z: 3 }, { x: 0, y: 2, z: -3 }
    ];

    displayPositions.forEach((pos, index) => {
      const display = this.assetSpawner.spawnAsset('holo-display', pos, {
        properties: {
          displayType: ['featured-creator', 'recent-activity', 'tutorial-progress', 'community-stats'][index],
          updateInterval: 10000,
          autoRotate: true
        }
      });
      
      display.components.set('contentUpdater', {
        updateContent: () => this.updateHolographicContent(index)
      });
    });

    console.log('⛲ Created central landmark with interactive displays');
  }

  /**
   * Create information kiosks around the plaza
   */
  private createInformationKiosks(): void {
    const kioskConfigs = [
      {
        id: 'room-directory',
        position: { x: 8, y: 0, z: 8 },
        title: 'Room Directory',
        description: 'Explore all available rooms and experiences',
        content: 'room-navigation',
        features: ['room-previews', 'player-counts', 'difficulty-ratings']
      },
      {
        id: 'tutorial-center',
        position: { x: -8, y: 0, z: 8 },
        title: 'Learning Center',
        description: 'Start your creator journey with interactive tutorials',
        content: 'tutorial-menu',
        features: ['progress-tracking', 'skill-assessments', 'achievement-display']
      },
      {
        id: 'asset-library',
        position: { x: 8, y: 0, z: -8 },
        title: 'Asset Library',
        description: 'Browse and spawn interactive assets',
        content: 'asset-browser',
        features: ['category-filters', 'search', 'favorites']
      },
      {
        id: 'community-hub',
        position: { x: -8, y: 0, z: -8 },
        title: 'Community Hub',
        description: 'Connect with other creators and see community highlights',
        content: 'community-features',
        features: ['creator-profiles', 'collaboration-requests', 'showcase-submissions']
      }
    ];

    kioskConfigs.forEach(config => {
      const kiosk = this.assetSpawner.spawnAsset('info-kiosk', config.position, {
        interactive: true,
        properties: {
          kioskId: config.id,
          title: config.title,
          description: config.description,
          contentType: config.content,
          features: config.features,
          holographicInterface: true
        }
      });

      // Add kiosk functionality
      kiosk.components.set('kioskInterface', {
        onActivate: (playerId: string) => this.activateKiosk(config.id, playerId),
        onNavigate: (playerId: string, selection: string) => this.handleKioskNavigation(config.id, playerId, selection),
        getContent: () => this.generateKioskContent(config.id)
      });

      const kioskData: InformationKiosk = {
        id: config.id,
        entity: kiosk,
        config,
        activeUsers: new Set(),
        lastUpdate: Date.now()
      };

      this.informationKiosks.set(config.id, kioskData);
      console.log(`📋 Created information kiosk: ${config.title}`);
    });
  }

  /**
   * Create asset showcase areas
   */
  private createAssetShowcases(): void {
    const showcaseConfigs = [
      {
        id: 'featured-creations',
        position: { x: 0, y: 0, z: 12 },
        title: 'Featured Community Creations',
        type: 'rotating-display',
        capacity: 5
      },
      {
        id: 'interactive-demos',
        position: { x: 12, y: 0, z: 0 },
        title: 'Try Interactive Assets',
        type: 'hands-on-demo',
        capacity: 8
      },
      {
        id: 'weekly-highlights',
        position: { x: 0, y: 0, z: -12 },
        title: 'Weekly Creator Highlights',
        type: 'spotlight-stage',
        capacity: 3
      },
      {
        id: 'collaboration-corner',
        position: { x: -12, y: 0, z: 0 },
        title: 'Collaboration Projects',
        type: 'group-workspace',
        capacity: 6
      }
    ];

    showcaseConfigs.forEach(config => {
      const showcaseArea = this.createShowcaseArea(config);
      this.showcaseAreas.set(config.id, showcaseArea);
    });
  }

  /**
   * Create social gathering areas with voice zones
   */
  private createSocialGatheringAreas(): void {
    const gatheringSpots = [
      {
        id: 'casual-chat',
        position: { x: 5, y: 0, z: 5 },
        theme: 'casual',
        seatingCapacity: 8,
        voiceZone: { min: { x: 2, y: 0, z: 2 }, max: { x: 8, y: 3, z: 8 } }
      },
      {
        id: 'creator-meetup',
        position: { x: -5, y: 0, z: 5 },
        theme: 'professional',
        seatingCapacity: 12,
        voiceZone: { min: { x: -8, y: 0, z: 2 }, max: { x: -2, y: 3, z: 8 } }
      },
      {
        id: 'newbie-corner',
        position: { x: 5, y: 0, z: -5 },
        theme: 'welcoming',
        seatingCapacity: 6,
        voiceZone: { min: { x: 2, y: 0, z: -8 }, max: { x: 8, y: 3, z: -2 } }
      },
      {
        id: 'collaboration-space',
        position: { x: -5, y: 0, z: -5 },
        theme: 'workspace',
        seatingCapacity: 10,
        voiceZone: { min: { x: -8, y: 0, z: -8 }, max: { x: -2, y: 3, z: -2 } }
      }
    ];

    gatheringSpots.forEach(spot => {
      // Create seating arrangement
      const seating = this.assetSpawner.spawnAsset(`seating-${spot.theme}`, spot.position, {
        properties: {
          capacity: spot.seatingCapacity,
          arrangement: 'circular',
          comfort: 'high',
          theme: spot.theme
        }
      });

      // Create voice zone for the area
      const voiceZone = this.socialManager.createVoiceZone(spot.voiceZone, {
        maxPlayers: spot.seatingCapacity + 2,
        spatialAudio: true
      });

      // Add ambient elements based on theme
      this.addAmbientElements(spot);

      const socialSpot: SocialSpot = {
        id: spot.id,
        seatingEntity: seating,
        voiceZone,
        theme: spot.theme,
        capacity: spot.seatingCapacity,
        currentOccupants: new Set()
      };

      this.socialGatheringSpots.set(spot.id, socialSpot);
      console.log(`🪑 Created social gathering spot: ${spot.id}`);
    });
  }

  /**
   * Setup creator spotlight wall
   */
  private setupCreatorSpotlight(): void {
    const wallPosition: Vec3 = { x: 0, y: 3, z: 15 };
    
    const spotlightWall = this.assetSpawner.spawnAsset('creator-spotlight-wall', wallPosition, {
      interactive: true,
      properties: {
        displayMode: 'dynamic',
        rotationInterval: 30000, // 30 seconds
        maxCreators: 12,
        categories: ['top-contributor', 'rising-star', 'mentor', 'innovator']
      }
    });

    // Add interactive elements
    spotlightWall.components.set('creatorSpotlight', {
      onCreatorSelect: (playerId: string, creatorId: string) => {
        this.showCreatorProfile(playerId, creatorId);
      },
      onNominate: (playerId: string, nomineeId: string, category: string) => {
        this.handleCreatorNomination(playerId, nomineeId, category);
      },
      updateSpotlight: () => this.updateCreatorSpotlight()
    });

    this.creatorWall = {
      entity: spotlightWall,
      featuredCreators: new Map(),
      nominations: new Map(),
      lastUpdate: Date.now()
    };

    console.log('🌟 Created creator spotlight wall');
  }

  /**
   * Setup welcome and onboarding system
   */
  private setupWelcomeSystem(): void {
    // Create welcome beacon for new players
    const welcomeBeacon = this.assetSpawner.spawnAsset('welcome-beacon', 
      { x: 0, y: 1, z: 8 }, {
      interactive: true,
      properties: {
        detectionRadius: 5,
        welcomeMessage: 'Welcome to Creator\'s Toolkit Hub!',
        showTutorialPrompt: true,
        trackFirstVisit: true
      }
    });

    welcomeBeacon.components.set('welcomeSystem', {
      onPlayerApproach: (playerId: string) => this.handlePlayerWelcome(playerId),
      onTutorialRequest: (playerId: string) => this.startOnboardingTutorial(playerId),
      isFirstVisit: (playerId: string) => this.checkFirstVisit(playerId)
    });

    console.log('👋 Welcome system initialized');
  }

  /**
   * Create showcase area based on configuration
   */
  private createShowcaseArea(config: any): ShowcaseArea {
    const baseEntity = this.assetSpawner.spawnAsset(`showcase-${config.type}`, config.position, {
      interactive: true,
      properties: {
        showcaseId: config.id,
        title: config.title,
        type: config.type,
        capacity: config.capacity,
        rotationEnabled: config.type === 'rotating-display'
      }
    });

    const showcasePlatforms: Entity[] = [];
    
    // Create individual display platforms
    for (let i = 0; i < config.capacity; i++) {
      const angle = (i / config.capacity) * Math.PI * 2;
      const radius = 3;
      const platformPos: Vec3 = {
        x: config.position.x + Math.cos(angle) * radius,
        y: config.position.y + 0.5,
        z: config.position.z + Math.sin(angle) * radius
      };

      const platform = this.assetSpawner.spawnAsset('display-platform', platformPos, {
        properties: {
          platformIndex: i,
          showcaseId: config.id,
          isEmpty: true
        }
      });

      showcasePlatforms.push(platform);
    }

    return {
      id: config.id,
      baseEntity,
      platforms: showcasePlatforms,
      config,
      currentDisplays: new Map(),
      lastRotation: Date.now()
    };
  }

  /**
   * Add ambient elements to social spots
   */
  private addAmbientElements(spot: any): void {
    const ambientElements: Record<string, any> = {
      casual: {
        lighting: 'warm-ambient',
        particles: 'fireflies',
        sound: 'nature-ambience'
      },
      professional: {
        lighting: 'clean-bright',
        particles: 'subtle-sparkles',
        sound: 'quiet-workspace'
      },
      welcoming: {
        lighting: 'soft-rainbow',
        particles: 'welcome-confetti',
        sound: 'gentle-chimes'
      },
      workspace: {
        lighting: 'focused-task',
        particles: 'productivity-aura',
        sound: 'creative-flow'
      }
    };

    const elements = ambientElements[spot.theme];
    if (elements) {
      this.assetSpawner.spawnAsset('ambient-controller', 
        { x: spot.position.x, y: spot.position.y + 2, z: spot.position.z }, {
        properties: elements
      });
    }
  }

  /**
   * Event handlers
   */
  private displayWelcomeMessage(playerId: string): void {
    this.emit('welcomeMessage', { 
      playerId, 
      message: 'Welcome to Creator\'s Toolkit Hub - where imagination meets innovation!' 
    });
  }

  private showRandomInspiration(playerId: string): void {
    const quotes = [
      'Every expert was once a beginner',
      'Creativity is intelligence having fun',
      'The best way to predict the future is to create it',
      'Innovation distinguishes between a leader and a follower'
    ];
    
    const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
    this.emit('inspiration', { playerId, quote: randomQuote });
  }

  private showCommunityStats(playerId: string): void {
    const stats = {
      totalCreators: 1247,
      worldsCreated: 3891,
      tutorialsCompleted: 8234,
      assetsShared: 15672
    };
    
    this.emit('communityStats', { playerId, stats });
  }

  private activateKiosk(kioskId: string, playerId: string): void {
    const kiosk = this.informationKiosks.get(kioskId);
    if (kiosk) {
      kiosk.activeUsers.add(playerId);
      this.emit('kioskActivated', { kioskId, playerId });
    }
  }

  private handleKioskNavigation(kioskId: string, playerId: string, selection: string): void {
    this.emit('kioskNavigation', { kioskId, playerId, selection });
  }

  private generateKioskContent(kioskId: string): any {
    // Generate dynamic content based on kiosk type
    return { kioskId, lastUpdate: Date.now() };
  }

  private updateHolographicContent(displayIndex: number): any {
    // Update holographic display content
    return { displayIndex, timestamp: Date.now() };
  }

  private handlePlayerWelcome(playerId: string): void {
    this.emit('playerWelcome', { playerId, isReturning: this.checkFirstVisit(playerId) });
  }

  private startOnboardingTutorial(playerId: string): void {
    this.emit('onboardingRequested', { playerId });
  }

  private checkFirstVisit(playerId: string): boolean {
    // In a real implementation, this would check player visit history
    return Math.random() > 0.5; // Simplified for demo
  }

  private showCreatorProfile(playerId: string, creatorId: string): void {
    this.emit('creatorProfileRequested', { playerId, creatorId });
  }

  private handleCreatorNomination(playerId: string, nomineeId: string, category: string): void {
    this.emit('creatorNomination', { playerId, nomineeId, category });
  }

  private updateCreatorSpotlight(): void {
    // Update the creator spotlight with latest community data
    console.log('✨ Updated creator spotlight');
  }

  private createCreatorWall(): CreatorWall {
    return {
      entity: {} as Entity, // Will be created in setupCreatorSpotlight
      featuredCreators: new Map(),
      nominations: new Map(),
      lastUpdate: Date.now()
    };
  }

  /**
   * Cleanup room resources
   */
  private cleanupRoom(): void {
    this.informationKiosks.clear();
    this.showcaseAreas.clear();
    this.socialGatheringSpots.clear();
    console.log('🧹 Cleaned up Central Plaza');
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
 * Central Plaza specific interfaces
 */
export interface InformationKiosk {
  id: string;
  entity: Entity;
  config: any;
  activeUsers: Set<string>;
  lastUpdate: number;
}

export interface ShowcaseArea {
  id: string;
  baseEntity: Entity;
  platforms: Entity[];
  config: any;
  currentDisplays: Map<string, any>;
  lastRotation: number;
}

export interface SocialSpot {
  id: string;
  seatingEntity: Entity;
  voiceZone: VoiceZone;
  theme: string;
  capacity: number;
  currentOccupants: Set<string>;
}

export interface CreatorWall {
  entity: Entity;
  featuredCreators: Map<string, CreatorProfile>;
  nominations: Map<string, Nomination>;
  lastUpdate: number;
}

export interface CreatorProfile {
  id: string;
  displayName: string;
  contributions: string[];
  achievements: string[];
  spotlightReason: string;
  nominator?: string;
}

export interface Nomination {
  id: string;
  nominator: string;
  nominee: string;
  category: string;
  reason: string;
  timestamp: number;
  votes: number;
}