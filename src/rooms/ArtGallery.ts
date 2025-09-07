/**
 * Art Gallery - Dynamic Community Showcase & Attribution Hub
 * Celebrates creator achievements with interactive exhibits
 * Features dynamic displays and community voting systems
 */

import { 
  RoomTemplate, 
  RoomCategory, 
  Entity, 
  Vec3, 
  Player, 
  EventEmitter, 
  EventHandler 
} from '../types/core.js';
import { AssetSpawner } from '../managers/AssetSpawner.js';
import { SocialManager } from '../managers/SocialManager.js';

export class ArtGallery implements EventEmitter {
  private eventHandlers: Map<string, Set<EventHandler>> = new Map();
  private exhibits: Map<string, ArtExhibit> = new Map();
  private auctionHouse: VirtualAuctionHouse;
  private creatorStudio: CreatorStudio;
  private attributionSystem: AttributionSystem;

  constructor(
    private assetSpawner: AssetSpawner,
    private socialManager: SocialManager
  ) {
    this.auctionHouse = this.createAuctionHouse();
    this.creatorStudio = this.createCreatorStudio();
    this.attributionSystem = new AttributionSystem();
  }

  /**
   * Get the room template for Art Gallery
   */
  getRoomTemplate(): RoomTemplate {
    return {
      id: 'art-gallery',
      displayName: 'Community Art Gallery',
      description: 'Showcase and discover amazing community creations with interactive exhibits',
      category: RoomCategory.VISUAL,
      dependencies: ['central-plaza'],
      setupFunction: () => this.setupRoom(),
      cleanupFunction: () => this.cleanupRoom(),
      config: {
        theme: 'modern-gallery',
        maxPlayers: 20,
        allowEditing: true,
        customProperties: {
          enableVoting: true,
          rotateExhibits: true,
          showAttribution: true,
          allowSubmissions: true
        }
      },
      previewImage: 'assets/art-gallery-preview.png',
      tutorialSteps: [
        {
          id: 'view-exhibit',
          title: 'Explore Art Exhibits',
          description: 'Interact with art pieces to learn about their creators',
          validation: (data: any) => data.exhibitsViewed >= 3
        },
        {
          id: 'submit-creation',
          title: 'Submit Your Own Art',
          description: 'Use the creator studio to submit your own creation',
          validation: (data: any) => data.submissionsCreated >= 1
        }
      ]
    };
  }

  /**
   * Setup the art gallery room
   */
  setupRoom(): void {
    console.log('🎨 Setting up Art Gallery...');
    
    // Create main exhibition hall
    this.createMainExhibitionHall();
    
    // Setup dynamic display system
    this.setupDynamicDisplays();
    
    // Create interactive exhibits
    this.createInteractiveExhibits();
    
    // Setup virtual auction house
    this.setupAuctionHouse();
    
    // Create creator studio area
    this.setupCreatorStudio();
    
    // Initialize attribution system
    this.initializeAttributionSystem();
    
    this.emit('roomSetup', { roomId: 'art-gallery' });
  }

  /**
   * Create main exhibition hall with adaptive lighting
   */
  private createMainExhibitionHall(): void {
    // Central skylight for natural ambiance
    const skylight = this.assetSpawner.spawnAsset('adaptive-skylight', 
      { x: 0, y: 8, z: 0 }, {
      properties: {
        lightIntensity: 0.8,
        colorTemperature: 5500, // Daylight
        adaptToArtwork: true,
        timeOfDaySync: true
      }
    });

    // Ambient sound system for gallery atmosphere
    const soundSystem = this.assetSpawner.spawnAsset('ambient-sound-system',
      { x: 0, y: 6, z: 0 }, {
      properties: {
        soundProfile: 'gallery-ambience',
        volume: 0.3,
        spatialAudio: true,
        adaptiveVolume: true
      }
    });

    // Gallery information desk
    const infoDesk = this.assetSpawner.spawnAsset('info-desk',
      { x: 0, y: 0, z: -8 }, {
      interactive: true,
      properties: {
        services: ['gallery-map', 'artist-bios', 'exhibition-schedule', 'submission-guidelines'],
        staffed: true,
        languages: ['universal-translate']
      }
    });

    infoDesk.components.set('informationServices', {
      onServiceRequest: (playerId: string, service: string) => {
        this.handleInformationRequest(playerId, service);
      },
      getGalleryMap: () => this.generateGalleryMap(),
      getExhibitionSchedule: () => this.getExhibitionSchedule()
    });

    console.log('🏛️ Created main exhibition hall with adaptive lighting');
  }

  /**
   * Setup dynamic display system with configurable layouts
   */
  private setupDynamicDisplays(): void {
    const displayConfigs = [
      {
        id: 'featured-wall',
        position: { x: 0, y: 2, z: 12 },
        type: 'large-wall-display',
        capacity: 9,
        layout: 'grid-3x3',
        rotation: 'weekly'
      },
      {
        id: 'rising-stars',
        position: { x: 8, y: 1, z: 0 },
        type: 'pedestal-collection',
        capacity: 6,
        layout: 'circular',
        rotation: 'daily'
      },
      {
        id: 'collaborative-space',
        position: { x: -8, y: 1, z: 0 },
        type: 'interactive-wall',
        capacity: 12,
        layout: 'dynamic-flow',
        rotation: 'real-time'
      },
      {
        id: 'hall-of-fame',
        position: { x: 0, y: 3, z: -12 },
        type: 'prestigious-display',
        capacity: 5,
        layout: 'spotlight-arrangement',
        rotation: 'monthly'
      }
    ];

    displayConfigs.forEach(config => {
      const displaySystem = this.createDynamicDisplay(config);
      
      // Add intelligent curation
      displaySystem.entity.components.set('curationAI', {
        evaluateCriteria: ['community-votes', 'technical-excellence', 'creativity', 'educational-value'],
        autoRotate: config.rotation !== 'manual',
        rotationInterval: this.getRotationInterval(config.rotation),
        onRotation: () => this.curateDisplayContent(config.id)
      });
    });
  }

  /**
   * Create interactive exhibits with touch-responsive elements
   */
  private createInteractiveExhibits(): void {
    const exhibitTemplates = [
      {
        id: 'physics-playground-showcase',
        title: 'Physics Masterpieces',
        description: 'Interactive physics-based creations from the community',
        position: { x: 6, y: 0, z: 6 },
        artworks: ['gravity-defying-sculpture', 'pendulum-symphony', 'water-simulation-art'],
        interactionType: 'physics-manipulation'
      },
      {
        id: 'audio-visual-experience',
        title: 'Soundscape Gallery',
        description: 'Musical and audio-visual community creations',
        position: { x: -6, y: 0, z: 6 },
        artworks: ['interactive-symphony', 'spatial-audio-garden', 'rhythm-visualization'],
        interactionType: 'audio-visual'
      },
      {
        id: 'collaborative-canvas',
        title: 'Community Collaboration Wall',
        description: 'Artworks created by multiple creators working together',
        position: { x: 6, y: 0, z: -6 },
        artworks: ['thousand-hands-mural', 'story-chain-comic', 'world-map-project'],
        interactionType: 'collaborative'
      },
      {
        id: 'emerging-artists',
        title: 'New Creator Spotlight',
        description: 'Featuring amazing work from creators just starting their journey',
        position: { x: -6, y: 0, z: -6 },
        artworks: ['first-world-series', 'beginner-masterpieces', 'learning-journey-docs'],
        interactionType: 'educational'
      }
    ];

    exhibitTemplates.forEach(template => {
      const exhibit = this.createInteractiveExhibit(template);
      this.exhibits.set(template.id, exhibit);
    });
  }

  /**
   * Setup virtual auction house for community voting
   */
  private setupAuctionHouse(): void {
    const auctionStage = this.assetSpawner.spawnAsset('auction-stage',
      { x: 0, y: 1, z: 8 }, {
      interactive: true,
      properties: {
        currentAuction: null,
        biddingEnabled: false,
        votingEnabled: true,
        displayDuration: 300000, // 5 minutes per artwork
        maxSimultaneousBidders: 20
      }
    });

    // Audience seating with vote tracking
    const seatingRows = [
      { x: 0, y: 0, z: 4, capacity: 8 },
      { x: 0, y: 0, z: 2, capacity: 10 },
      { x: 0, y: 0, z: 0, capacity: 12 }
    ];

    seatingRows.forEach((row, index) => {
      const seating = this.assetSpawner.spawnAsset(`audience-seating-${index}`, row, {
        properties: {
          capacity: row.capacity,
          hasVotingInterface: true,
          comfortLevel: 'high'
        }
      });

      seating.components.set('votingInterface', {
        onVote: (playerId: string, vote: VoteData) => this.handleVote(playerId, vote),
        getCurrentArtwork: () => this.auctionHouse.currentArtwork,
        getVotingOptions: () => ['creativity', 'technical-skill', 'educational-value', 'community-impact']
      });
    });

    // Live voting display
    const votingDisplay = this.assetSpawner.spawnAsset('live-voting-display',
      { x: 0, y: 4, z: 8 }, {
      properties: {
        updateInterval: 1000,
        showRealTimeResults: true,
        anonymizeVoters: true
      }
    });

    this.auctionHouse.stage = auctionStage;
    this.auctionHouse.votingDisplay = votingDisplay;
    this.auctionHouse.isActive = false;

    console.log('🔨 Setup virtual auction house with community voting');
  }

  /**
   * Setup creator studio for submissions
   */
  private setupCreatorStudio(): void {
    const studioPosition = { x: 12, y: 0, z: 0 };
    
    const workbench = this.assetSpawner.spawnAsset('creator-workbench', studioPosition, {
      interactive: true,
      properties: {
        tools: ['3d-model-viewer', 'texture-editor', 'animation-previewer', 'metadata-editor'],
        supportedFormats: ['glb', 'fbx', 'obj', 'texture-maps'],
        maxFileSize: '10MB',
        collaborativeMode: true
      }
    });

    // Submission portal
    const submissionPortal = this.assetSpawner.spawnAsset('submission-portal',
      { x: 14, y: 1, z: 0 }, {
      interactive: true,
      properties: {
        submissionGuidelines: this.getSubmissionGuidelines(),
        autoScreening: true,
        moderationQueue: true,
        feedbackSystem: true
      }
    });

    // Preview area
    const previewArea = this.assetSpawner.spawnAsset('preview-stage',
      { x: 12, y: 0, z: 3 }, {
      properties: {
        lighting: 'neutral-showcase',
        backdrop: 'customizable',
        viewingAngles: 'orbital-camera'
      }
    });

    submissionPortal.components.set('submissionHandler', {
      onSubmission: (playerId: string, artwork: ArtworkSubmission) => {
        this.handleArtworkSubmission(playerId, artwork);
      },
      validateSubmission: (artwork: ArtworkSubmission) => {
        return this.validateSubmission(artwork);
      },
      getSubmissionStatus: (submissionId: string) => {
        return this.getSubmissionStatus(submissionId);
      }
    });

    this.creatorStudio = {
      workbench,
      submissionPortal,
      previewArea,
      activeCreators: new Set(),
      pendingSubmissions: new Map()
    };

    console.log('🎭 Setup creator studio for community submissions');
  }

  /**
   * Initialize attribution system
   */
  private initializeAttributionSystem(): void {
    // Create attribution displays throughout gallery
    const attributionPoints = [
      { x: 2, y: 1.5, z: 10 }, { x: -2, y: 1.5, z: 10 },
      { x: 10, y: 1.5, z: 2 }, { x: 10, y: 1.5, z: -2 },
      { x: 2, y: 1.5, z: -10 }, { x: -2, y: 1.5, z: -10 },
      { x: -10, y: 1.5, z: 2 }, { x: -10, y: 1.5, z: -2 }
    ];

    attributionPoints.forEach((point, index) => {
      const attributionDisplay = this.assetSpawner.spawnAsset('attribution-display', point, {
        interactive: true,
        properties: {
          displayId: `attribution_${index}`,
          showCreatorInfo: true,
          showLicenseInfo: true,
          showRemixHistory: true,
          enableContactCreator: true
        }
      });

      attributionDisplay.components.set('attributionLogic', {
        onCreatorContact: (viewerId: string, creatorId: string) => {
          this.facilitateCreatorContact(viewerId, creatorId);
        },
        showRemixHistory: (artworkId: string) => {
          return this.attributionSystem.getRemixHistory(artworkId);
        }
      });
    });

    console.log('📝 Initialized attribution system throughout gallery');
  }

  /**
   * Create dynamic display system
   */
  private createDynamicDisplay(config: any): { entity: Entity; config: any } {
    const baseEntity = this.assetSpawner.spawnAsset(`display-${config.type}`, config.position, {
      interactive: true,
      properties: {
        displayId: config.id,
        capacity: config.capacity,
        layout: config.layout,
        currentArtworks: [],
        rotationSchedule: config.rotation
      }
    });

    // Create individual display frames/pedestals
    const displayFrames: Entity[] = [];
    const positions = this.calculateDisplayPositions(config.position, config.capacity, config.layout);
    
    positions.forEach((pos, index) => {
      const frame = this.assetSpawner.spawnAsset('smart-display-frame', pos, {
        interactive: true,
        properties: {
          frameIndex: index,
          parentDisplayId: config.id,
          adaptiveLighting: true,
          touchResponsive: true
        }
      });

      frame.components.set('artworkDisplay', {
        onArtworkTouch: (playerId: string, artworkId: string) => {
          this.handleArtworkInteraction(playerId, artworkId);
        },
        showArtworkDetails: (artworkId: string) => {
          return this.getArtworkDetails(artworkId);
        }
      });

      displayFrames.push(frame);
    });

    return {
      entity: baseEntity,
      config: { ...config, frames: displayFrames }
    };
  }

  /**
   * Create interactive exhibit
   */
  private createInteractiveExhibit(template: any): ArtExhibit {
    const exhibitBase = this.assetSpawner.spawnAsset('exhibit-base', template.position, {
      interactive: true,
      properties: {
        exhibitId: template.id,
        title: template.title,
        description: template.description,
        interactionType: template.interactionType,
        currentArtwork: null
      }
    });

    // Create interaction-specific elements
    const interactionElements = this.createInteractionElements(template.interactionType, template.position);

    const exhibit: ArtExhibit = {
      id: template.id,
      baseEntity: exhibitBase,
      interactionElements,
      currentArtwork: null,
      visitCount: 0,
      ratings: new Map(),
      comments: []
    };

    // Add real-time analytics
    exhibitBase.components.set('analyticsTracker', {
      onVisit: (playerId: string) => {
        exhibit.visitCount++;
        this.emit('exhibitVisit', { exhibitId: template.id, playerId });
      },
      onRating: (playerId: string, rating: number) => {
        exhibit.ratings.set(playerId, rating);
        this.emit('artworkRated', { exhibitId: template.id, playerId, rating });
      },
      onComment: (playerId: string, comment: string) => {
        exhibit.comments.push({ playerId, comment, timestamp: Date.now() });
        this.emit('artworkCommented', { exhibitId: template.id, playerId });
      }
    });

    return exhibit;
  }

  /**
   * Handle artwork interaction
   */
  private handleArtworkInteraction(playerId: string, artworkId: string): void {
    this.emit('artworkInteraction', { playerId, artworkId });
    
    // Show detailed information about the artwork
    const artworkDetails = this.getArtworkDetails(artworkId);
    this.emit('showArtworkDetails', { playerId, details: artworkDetails });
  }

  /**
   * Get artwork details including attribution
   */
  private getArtworkDetails(artworkId: string): ArtworkDetails {
    return {
      id: artworkId,
      title: `Community Creation ${artworkId}`,
      creator: `Creator_${Math.floor(Math.random() * 1000)}`,
      description: 'An amazing community creation showcasing creativity and technical skill',
      creationDate: new Date().toISOString(),
      license: 'CC BY 4.0',
      remixable: true,
      stats: {
        views: Math.floor(Math.random() * 1000),
        likes: Math.floor(Math.random() * 100),
        remixes: Math.floor(Math.random() * 20)
      },
      tags: ['community', 'creative', 'interactive']
    };
  }

  /**
   * Utility methods
   */
  private calculateDisplayPositions(center: Vec3, capacity: number, layout: string): Vec3[] {
    const positions: Vec3[] = [];
    
    switch (layout) {
      case 'grid-3x3':
        for (let i = 0; i < Math.min(capacity, 9); i++) {
          const row = Math.floor(i / 3) - 1;
          const col = (i % 3) - 1;
          positions.push({
            x: center.x + col * 3,
            y: center.y + row * 2,
            z: center.z
          });
        }
        break;
        
      case 'circular':
        for (let i = 0; i < capacity; i++) {
          const angle = (i / capacity) * Math.PI * 2;
          const radius = 4;
          positions.push({
            x: center.x + Math.cos(angle) * radius,
            y: center.y,
            z: center.z + Math.sin(angle) * radius
          });
        }
        break;
        
      default:
        // Linear arrangement
        for (let i = 0; i < capacity; i++) {
          positions.push({
            x: center.x + (i - capacity/2) * 2,
            y: center.y,
            z: center.z
          });
        }
    }
    
    return positions;
  }

  private getRotationInterval(rotation: string): number {
    const intervals: Record<string, number> = {
      'real-time': 30000, // 30 seconds
      'daily': 86400000, // 24 hours
      'weekly': 604800000, // 7 days
      'monthly': 2628000000 // ~30 days
    };
    
    return intervals[rotation] || 86400000;
  }

  private createInteractionElements(type: string, position: Vec3): Entity[] {
    const elements: Entity[] = [];
    
    switch (type) {
      case 'physics-manipulation':
        elements.push(this.assetSpawner.spawnAsset('physics-controls', 
          { x: position.x + 2, y: position.y, z: position.z }));
        break;
        
      case 'audio-visual':
        elements.push(this.assetSpawner.spawnAsset('audio-mixer', 
          { x: position.x + 2, y: position.y, z: position.z }));
        break;
        
      case 'collaborative':
        elements.push(this.assetSpawner.spawnAsset('collaboration-tools', 
          { x: position.x + 2, y: position.y, z: position.z }));
        break;
        
      case 'educational':
        elements.push(this.assetSpawner.spawnAsset('learning-interface', 
          { x: position.x + 2, y: position.y, z: position.z }));
        break;
    }
    
    return elements;
  }

  private createAuctionHouse(): VirtualAuctionHouse {
    return {
      stage: {} as Entity, // Will be created in setupAuctionHouse
      votingDisplay: {} as Entity,
      currentArtwork: null,
      isActive: false,
      votingResults: new Map(),
      auctionHistory: []
    };
  }

  private createCreatorStudio(): CreatorStudio {
    return {
      workbench: {} as Entity, // Will be created in setupCreatorStudio
      submissionPortal: {} as Entity,
      previewArea: {} as Entity,
      activeCreators: new Set(),
      pendingSubmissions: new Map()
    };
  }

  // Additional methods for interaction handling
  private handleInformationRequest(playerId: string, service: string): void {
    this.emit('informationRequest', { playerId, service });
  }

  private generateGalleryMap(): any {
    return { sections: ['main-hall', 'exhibits', 'auction-house', 'creator-studio'] };
  }

  private getExhibitionSchedule(): any {
    return { current: 'Community Masterpieces', upcoming: 'Rising Stars Showcase' };
  }

  private curateDisplayContent(displayId: string): void {
    console.log(`🎨 Curating content for display: ${displayId}`);
  }

  private handleVote(playerId: string, vote: VoteData): void {
    this.emit('voteReceived', { playerId, vote });
  }

  private handleArtworkSubmission(playerId: string, artwork: ArtworkSubmission): void {
    this.emit('artworkSubmitted', { playerId, artwork });
  }

  private validateSubmission(artwork: ArtworkSubmission): boolean {
    return artwork.title.length > 0 && artwork.creator.length > 0;
  }

  private getSubmissionStatus(submissionId: string): string {
    return 'pending'; // Simplified
  }

  private getSubmissionGuidelines(): string[] {
    return [
      'Original work or properly attributed remixes only',
      'Family-friendly content',
      'Maximum file size: 10MB',
      'Include proper attribution for any remixed elements'
    ];
  }

  private facilitateCreatorContact(viewerId: string, creatorId: string): void {
    this.emit('creatorContactRequested', { viewerId, creatorId });
  }

  /**
   * Cleanup room resources
   */
  private cleanupRoom(): void {
    this.exhibits.clear();
    console.log('🧹 Cleaned up Art Gallery');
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
 * Attribution System for tracking creator credits
 */
class AttributionSystem {
  private attributionDatabase: Map<string, AttributionRecord> = new Map();

  getRemixHistory(artworkId: string): RemixHistoryEntry[] {
    const record = this.attributionDatabase.get(artworkId);
    return record?.remixHistory || [];
  }

  addAttribution(artworkId: string, record: AttributionRecord): void {
    this.attributionDatabase.set(artworkId, record);
  }
}

/**
 * Art Gallery specific interfaces
 */
export interface ArtExhibit {
  id: string;
  baseEntity: Entity;
  interactionElements: Entity[];
  currentArtwork: string | null;
  visitCount: number;
  ratings: Map<string, number>;
  comments: Comment[];
}

export interface VirtualAuctionHouse {
  stage: Entity;
  votingDisplay: Entity;
  currentArtwork: string | null;
  isActive: boolean;
  votingResults: Map<string, VoteData[]>;
  auctionHistory: AuctionEvent[];
}

export interface CreatorStudio {
  workbench: Entity;
  submissionPortal: Entity;
  previewArea: Entity;
  activeCreators: Set<string>;
  pendingSubmissions: Map<string, ArtworkSubmission>;
}

export interface VoteData {
  category: string;
  score: number;
  comment?: string;
}

export interface ArtworkSubmission {
  id: string;
  title: string;
  creator: string;
  description: string;
  fileUrl: string;
  thumbnailUrl: string;
  tags: string[];
  license: string;
  remixable: boolean;
  submissionDate: number;
}

export interface ArtworkDetails {
  id: string;
  title: string;
  creator: string;
  description: string;
  creationDate: string;
  license: string;
  remixable: boolean;
  stats: {
    views: number;
    likes: number;
    remixes: number;
  };
  tags: string[];
}

export interface AttributionRecord {
  originalCreator: string;
  contributors: string[];
  license: string;
  remixHistory: RemixHistoryEntry[];
  creationDate: number;
}

export interface RemixHistoryEntry {
  remixer: string;
  remixDate: number;
  changes: string[];
  newLicense?: string;
}

export interface AuctionEvent {
  artworkId: string;
  startTime: number;
  endTime: number;
  votes: VoteData[];
  winner?: string;
}

export interface Comment {
  playerId: string;
  comment: string;
  timestamp: number;
}