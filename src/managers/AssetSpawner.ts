/**
 * Asset Spawning System - Interactive Assets Mini-Challenge Component
 * Dynamic and reusable asset management for creators
 * Designed to win the Interactive Assets mini-challenge
 */

import { 
  AssetTemplate, 
  AssetCategory, 
  SpawnConfig, 
  Entity, 
  Transform, 
  Vec3, 
  PhysicsConfig, 
  EventEmitter, 
  EventHandler,
  RemixConfig 
} from '../types/core.js';

export class AssetSpawner implements EventEmitter {
  private assetTemplates: Map<string, AssetTemplate> = new Map();
  private spawnedAssets: Map<string, Entity> = new Map();
  private eventHandlers: Map<string, Set<EventHandler>> = new Map();
  private nextEntityId: number = 1;

  constructor() {
    this.initializeDefaultAssets();
  }

  /**
   * Register a new asset template
   * Core functionality for remixable asset sharing
   */
  registerAssetTemplate(template: AssetTemplate): void {
    this.assetTemplates.set(template.id, template);
    this.emit('assetRegistered', { template });
    console.log(`📦 Registered asset: ${template.displayName}`);
  }

  /**
   * Spawn an asset instance with configuration
   * Main spawning functionality with full customization
   */
  spawnAsset(assetId: string, position: Vec3, config?: SpawnConfig): Entity {
    const template = this.assetTemplates.get(assetId);
    if (!template) {
      throw new Error(`Asset template ${assetId} not found`);
    }

    const entityId = `entity_${this.nextEntityId++}`;
    
    const defaultTransform: Transform = {
      position,
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 }
    };

    const entity: Entity = {
      id: entityId,
      name: template.displayName,
      transform: config?.transform ? 
        { ...defaultTransform, ...config.transform } : 
        defaultTransform,
      components: new Map(),
      active: true
    };

    // Add physics component if specified
    if (config?.physics) {
      entity.components.set('physics', config.physics);
    }

    // Add interactive component
    if (config?.interactive !== false) {
      entity.components.set('interactive', {
        grabbable: true,
        highlightOnHover: true,
        customActions: this.getAssetActions(template.category)
      });
    }

    // Add custom properties
    if (config?.properties) {
      entity.components.set('properties', config.properties);
    }

    // Add asset metadata for remix tracking
    entity.components.set('assetMetadata', {
      templateId: assetId,
      creator: template.creator,
      spawnTime: Date.now(),
      remixable: template.remixable
    });

    this.spawnedAssets.set(entityId, entity);
    this.emit('assetSpawned', { entity, template, config });
    
    console.log(`✨ Spawned ${template.displayName} at (${position.x}, ${position.y}, ${position.z})`);
    return entity;
  }

  /**
   * Spawn multiple assets in a pattern
   * Useful for creating asset collections or scenes
   */
  spawnAssetCollection(
    assetId: string, 
    positions: Vec3[], 
    config?: SpawnConfig
  ): Entity[] {
    return positions.map(position => this.spawnAsset(assetId, position, config));
  }

  /**
   * Create an interactive asset spawner pad
   * Players can interact with this to spawn assets dynamically
   */
  createSpawnerPad(
    position: Vec3, 
    availableAssets: string[], 
    spawnerConfig?: SpawnerPadConfig
  ): Entity {
    const padEntity = this.spawnAsset('spawner-pad', position, {
      interactive: true,
      properties: {
        availableAssets,
        spawnOffset: spawnerConfig?.spawnOffset || { x: 0, y: 1, z: 0 },
        maxAssets: spawnerConfig?.maxAssets || 10,
        requirePermission: spawnerConfig?.requirePermission || false
      }
    });

    // Add spawner logic
    padEntity.components.set('spawnerLogic', {
      onInteract: (playerId: string, selectedAssetId: string) => {
        const spawnPosition: Vec3 = {
          x: position.x + (spawnerConfig?.spawnOffset?.x || 0),
          y: position.y + (spawnerConfig?.spawnOffset?.y || 1),
          z: position.z + (spawnerConfig?.spawnOffset?.z || 0)
        };

        return this.spawnAsset(selectedAssetId, spawnPosition);
      }
    });

    return padEntity;
  }

  /**
   * Get all available asset templates
   * Used for UI generation and asset discovery
   */
  getAvailableAssets(): AssetTemplate[] {
    return Array.from(this.assetTemplates.values());
  }

  /**
   * Get assets by category
   * Helps organize asset selection in UI
   */
  getAssetsByCategory(category: AssetCategory): AssetTemplate[] {
    return Array.from(this.assetTemplates.values())
      .filter(template => template.category === category);
  }

  /**
   * Search assets by tags or name
   * Powerful discovery system for creators
   */
  searchAssets(query: string): AssetTemplate[] {
    const lowerQuery = query.toLowerCase();
    return Array.from(this.assetTemplates.values())
      .filter(template => 
        template.displayName.toLowerCase().includes(lowerQuery) ||
        template.description.toLowerCase().includes(lowerQuery) ||
        template.tags.some(tag => tag.toLowerCase().includes(lowerQuery))
      );
  }

  /**
   * Get remix configuration for an asset
   * Essential for open source sharing
   */
  getRemixConfig(assetId: string): RemixConfig | null {
    const template = this.assetTemplates.get(assetId);
    if (!template || !template.remixable) {
      return null;
    }

    return {
      allowCopy: true,
      allowModify: true,
      attribution: `Created by ${template.creator}`,
      licenseType: 'MIT' as any,
      dependencies: [],
      setupInstructions: template.documentation || `Use AssetSpawner.spawnAsset('${assetId}', position) to spawn this asset.`
    };
  }

  /**
   * Remove spawned asset
   */
  removeAsset(entityId: string): boolean {
    const entity = this.spawnedAssets.get(entityId);
    if (!entity) return false;

    this.spawnedAssets.delete(entityId);
    this.emit('assetRemoved', { entityId, entity });
    return true;
  }

  /**
   * Get all spawned assets
   */
  getSpawnedAssets(): Map<string, Entity> {
    return new Map(this.spawnedAssets);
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
   * Get category-specific actions for interactivity
   */
  private getAssetActions(category: AssetCategory): string[] {
    const actionMap: Record<AssetCategory, string[]> = {
      [AssetCategory.TOOLS]: ['grab', 'use', 'throw'],
      [AssetCategory.FURNITURE]: ['sit', 'grab', 'rotate'],
      [AssetCategory.DECORATIONS]: ['grab', 'rotate', 'scale'],
      [AssetCategory.INTERACTIVE]: ['interact', 'activate', 'configure'],
      [AssetCategory.AUDIO]: ['play', 'stop', 'volume'],
      [AssetCategory.EFFECTS]: ['trigger', 'configure', 'reset']
    };

    return actionMap[category] || ['grab', 'interact'];
  }

  /**
   * Initialize default interactive assets
   * These serve as examples for the competition
   */
  private initializeDefaultAssets(): void {
    const defaultAssets: Partial<AssetTemplate>[] = [
      {
        id: 'cooking-pot',
        displayName: 'Interactive Cooking Pot',
        description: 'A physics-enabled cooking pot for ingredient combination',
        category: AssetCategory.TOOLS,
        tags: ['cooking', 'physics', 'interactive'],
        creator: 'ToolkitHub',
        remixable: true,
        documentation: 'Drag ingredients into the pot to create recipes. Supports custom recipe definitions.'
      },
      {
        id: 'music-synthesizer',
        displayName: 'Virtual Synthesizer',
        description: 'Multi-octave synthesizer with spatial audio',
        category: AssetCategory.INTERACTIVE,
        tags: ['music', 'audio', 'instrument'],
        creator: 'ToolkitHub',
        remixable: true,
        documentation: 'Click keys to play notes. Supports custom sound banks and effects.'
      },
      {
        id: 'art-easel',
        displayName: 'Digital Art Easel',
        description: '3D painting easel with collaborative drawing',
        category: AssetCategory.INTERACTIVE,
        tags: ['art', 'drawing', 'collaborative'],
        creator: 'ToolkitHub',
        remixable: true,
        documentation: 'Multi-user drawing surface with brush selection and color palette.'
      },
      {
        id: 'game-dice',
        displayName: 'Physics Dice Set',
        description: 'Realistic dice with customizable sides and physics',
        category: AssetCategory.TOOLS,
        tags: ['gaming', 'physics', 'randomizer'],
        creator: 'ToolkitHub',
        remixable: true,
        documentation: 'Throw dice for random numbers. Supports custom faces and weighted rolls.'
      },
      {
        id: 'tutorial-screen',
        displayName: 'Interactive Tutorial Display',
        description: 'Large screen for tutorials with step-by-step guidance',
        category: AssetCategory.INTERACTIVE,
        tags: ['education', 'tutorial', 'display'],
        creator: 'ToolkitHub',
        remixable: true,
        documentation: 'Displays tutorial content with navigation controls and progress tracking.'
      },
      {
        id: 'spawner-pad',
        displayName: 'Asset Spawner Pad',
        description: 'Interactive pad for spawning and managing assets',
        category: AssetCategory.INTERACTIVE,
        tags: ['spawning', 'management', 'utility'],
        creator: 'ToolkitHub',
        remixable: true,
        documentation: 'Place this pad to allow players to spawn assets interactively.'
      },
      {
        id: 'portal-gateway',
        displayName: 'Room Portal Gateway',
        description: 'Interactive portal for seamless room navigation',
        category: AssetCategory.INTERACTIVE,
        tags: ['navigation', 'portal', 'teleport'],
        creator: 'ToolkitHub',
        remixable: true,
        documentation: 'Portal that provides instant travel between different rooms in the hub.'
      },
      {
        id: 'preview-screen',
        displayName: 'Room Preview Screen',
        description: 'Display screen showing room preview and information',
        category: AssetCategory.INTERACTIVE,
        tags: ['display', 'preview', 'information'],
        creator: 'ToolkitHub',
        remixable: true,
        documentation: 'Shows preview images and information about destination rooms.'
      },
      {
        id: 'navigation-kiosk',
        displayName: 'Interactive Navigation Kiosk',
        description: 'Central navigation interface with room directory and map',
        category: AssetCategory.INTERACTIVE,
        tags: ['navigation', 'directory', 'map'],
        creator: 'ToolkitHub',
        remixable: true,
        documentation: 'Interactive kiosk showing all available rooms and navigation options.'
      }
    ];

    defaultAssets.forEach(asset => {
      const template: AssetTemplate = {
        ...asset,
        prefabPath: `assets/${asset.id}.prefab`,
        thumbnailPath: `assets/${asset.id}_thumb.png`
      } as AssetTemplate;
      
      this.registerAssetTemplate(template);
    });
  }
}

export interface SpawnerPadConfig {
  spawnOffset?: Vec3;
  maxAssets?: number;
  requirePermission?: boolean;
}