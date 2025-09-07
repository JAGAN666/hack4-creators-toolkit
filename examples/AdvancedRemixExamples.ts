/**
 * Advanced Remix Examples - Showcase of Toolkit Flexibility
 * Demonstrates how to transform the Creator's Toolkit Hub for different use cases
 * Perfect for competition judges to see remixability in action
 */

import { 
  CreatorsToolkitHub, 
  RoomTemplate, 
  RoomCategory, 
  AssetTemplate, 
  AssetCategory,
  Tutorial,
  CollaborationConfig 
} from '../src/index.js';

/**
 * Example 1: Transform into Educational Science Lab
 * Shows how to remix the cooking lab into a chemistry education platform
 */
export class ScienceLabRemix {
  private hub: CreatorsToolkitHub;

  constructor() {
    this.hub = new CreatorsToolkitHub();
  }

  async createScienceLab(): Promise<void> {
    console.log('🧪 Creating Science Lab from Cooking Lab...');

    // Get the core managers to work with
    const { roomManager, assetSpawner, tutorialManager, socialManager } = this.hub.getManagers();

    // Create custom chemistry room based on cooking lab architecture
    const chemistryLab: RoomTemplate = {
      id: 'chemistry-lab',
      displayName: 'Interactive Chemistry Lab',
      description: 'Learn chemistry through hands-on experiments with realistic reactions',
      category: RoomCategory.EDUCATIONAL,
      dependencies: ['central-plaza'],
      setupFunction: async () => {
        console.log('Setting up chemistry lab...');
        
        // Spawn chemistry stations (remix of cooking stations)
        const stationPositions = [
          { x: -5, y: 0, z: 0 }, { x: 5, y: 0, z: 0 },
          { x: 0, y: 0, z: -5 }, { x: 0, y: 0, z: 5 }
        ];

        stationPositions.forEach(async (pos, index) => {
          // Chemistry workbench (remixed from cooking station)
          const workbench = assetSpawner.spawnAsset('chemistry-workbench', pos, {
            physics: { mass: 50, friction: 1, bounciness: 0, isKinematic: true },
            interactive: true,
            properties: {
              stationId: `chem_station_${index}`,
              equipment: ['bunsen-burner', 'test-tubes', 'beakers', 'ph-strips'],
              safetyLevel: 'educational', // Prevents dangerous combinations
              maxStudents: 4
            }
          });

          // Safety equipment spawner
          assetSpawner.createSpawnerPad(
            { x: pos.x + 2, y: pos.y + 0.5, z: pos.z },
            ['safety-goggles', 'lab-coat', 'gloves'],
            { maxAssets: 8, requirePermission: false }
          );
        });

        // Element spawners (remix of ingredient spawners)
        const elementCategories = [
          { elements: ['hydrogen', 'oxygen', 'nitrogen'], position: { x: -8, y: 1, z: 8 } },
          { elements: ['carbon', 'sulfur', 'phosphorus'], position: { x: 8, y: 1, z: 8 } },
          { elements: ['sodium', 'chlorine', 'calcium'], position: { x: -8, y: 1, z: -8 } },
          { elements: ['iron', 'copper', 'zinc'], position: { x: 8, y: 1, z: -8 } }
        ];

        elementCategories.forEach(category => {
          category.elements.forEach(element => {
            // Register chemical element as interactive asset
            assetSpawner.registerAssetTemplate({
              id: element,
              displayName: element.charAt(0).toUpperCase() + element.slice(1),
              description: `Chemical element: ${element}`,
              category: AssetCategory.INTERACTIVE,
              tags: ['chemistry', 'element', 'educational'],
              creator: 'ScienceLabRemix',
              remixable: true,
              prefabPath: `assets/elements/${element}.prefab`,
              thumbnailPath: `assets/elements/${element}_thumb.png`
            });
          });

          // Create element spawner
          assetSpawner.createSpawnerPad(
            category.position,
            category.elements,
            { maxAssets: 15, spawnOffset: { x: 0, y: 0.5, z: 0 } }
          );
        });

        // Periodic table display (remix of recipe board)
        const periodicTable = assetSpawner.spawnAsset('periodic-table-display', 
          { x: 0, y: 2, z: -12 }, {
          interactive: true,
          properties: {
            displayMode: 'interactive',
            showProperties: true,
            enableQuizMode: true,
            discoveredElements: new Set()
          }
        });
      },
      cleanupFunction: () => console.log('Cleaning up chemistry lab'),
      config: {
        theme: 'modern-laboratory',
        maxPlayers: 16,
        allowEditing: true,
        customProperties: {
          safetyMode: true,
          reactionDatabase: 'educational-chemistry',
          enableTeamExperiments: true
        }
      }
    };

    // Add the chemistry lab to our hub
    this.hub.addCustomRoom(chemistryLab);

    // Create chemistry-specific tutorials
    const chemistryTutorial: Tutorial = {
      id: 'chemistry-basics',
      title: 'Chemistry Lab Safety & Basic Reactions',
      description: 'Learn safe laboratory practices and perform basic chemical reactions',
      category: 'beginner',
      estimatedTime: '20 minutes',
      steps: [
        {
          id: 'safety-equipment',
          title: 'Put on Safety Equipment',
          description: 'Always wear safety goggles, lab coat, and gloves in the chemistry lab',
          validation: (data: any) => data.safetyEquipment?.length >= 3,
          successFeedback: 'Great! Safety first in any laboratory environment.',
          hint: 'Look for the safety equipment spawner near each workbench.'
        },
        {
          id: 'simple-reaction',
          title: 'Create Your First Reaction',
          description: 'Combine hydrogen and oxygen to create water (H₂O)',
          validation: (data: any) => data.reactionResult === 'H2O',
          successFeedback: 'Excellent! You\'ve successfully created water through chemical synthesis.',
          hint: 'You need 2 hydrogen atoms and 1 oxygen atom.'
        },
        {
          id: 'observe-results',
          title: 'Record Your Observations',
          description: 'Document what happened during your reaction',
          validation: (data: any) => data.observationsRecorded > 0,
          successFeedback: 'Good scientific practice! Always document your experiments.'
        }
      ]
    };

    // Register the chemistry tutorial
    tutorialManager.getAvailableTutorials().push(chemistryTutorial);

    console.log('🧬 Science Lab remix complete! Chemistry education ready.');
  }

  /**
   * Custom reaction system (remix of cooking combinations)
   */
  performChemicalReaction(elements: string[], method: string): ChemicalReactionResult {
    const reactions: Record<string, any> = {
      'H2+O': { product: 'H2O', name: 'Water Formation', type: 'synthesis' },
      'Na+Cl': { product: 'NaCl', name: 'Salt Formation', type: 'ionic' },
      'C+O2': { product: 'CO2', name: 'Combustion', type: 'oxidation' }
    };

    const reactionKey = elements.sort().join('+');
    const reaction = reactions[reactionKey];

    if (reaction) {
      return {
        success: true,
        product: reaction.product,
        reactionName: reaction.name,
        reactionType: reaction.type,
        educationalNote: `This is a ${reaction.type} reaction where ${elements.join(' and ')} combine to form ${reaction.product}.`,
        safetyNotes: method === 'heating' ? ['Use proper ventilation', 'Wear heat-resistant gloves'] : []
      };
    }

    return {
      success: false,
      product: null,
      reactionName: 'No Reaction',
      reactionType: 'none',
      educationalNote: 'These elements do not react under these conditions. Try different combinations or methods!',
      safetyNotes: []
    };
  }
}

/**
 * Example 2: Corporate Training Hub
 * Transform the toolkit into a professional development platform
 */
export class CorporateTrainingRemix {
  private hub: CreatorsToolkitHub;

  constructor() {
    this.hub = new CreatorsToolkitHub();
  }

  async createCorporateTrainingHub(): Promise<void> {
    console.log('💼 Creating Corporate Training Hub...');

    const { roomManager, socialManager, tutorialManager, assetSpawner } = this.hub.getManagers();

    // Transform central plaza into corporate lobby
    const corporateLobby: RoomTemplate = {
      id: 'corporate-lobby',
      displayName: 'Executive Training Lobby',
      description: 'Professional development hub for corporate teams',
      category: RoomCategory.SOCIAL,
      dependencies: [],
      setupFunction: async () => {
        // Reception desk with company branding
        const receptionDesk = assetSpawner.spawnAsset('corporate-reception', 
          { x: 0, y: 0, z: -8 }, {
          properties: {
            companyLogo: 'customizable',
            services: ['schedule-training', 'team-assignments', 'progress-reports'],
            virtualReceptionist: true
          }
        });

        // Executive meeting areas (remix of social gathering spots)
        const meetingAreas = [
          { id: 'board-room', position: { x: -8, y: 0, z: 0 }, capacity: 12, level: 'executive' },
          { id: 'team-space', position: { x: 8, y: 0, z: 0 }, capacity: 8, level: 'manager' },
          { id: 'collaboration-zone', position: { x: 0, y: 0, z: 8 }, capacity: 16, level: 'all-hands' }
        ];

        meetingAreas.forEach(area => {
          const meetingSpace = assetSpawner.spawnAsset(`meeting-room-${area.level}`, area.position, {
            properties: {
              capacity: area.capacity,
              aVEquipment: ['projector', 'whiteboard', 'video-conference'],
              bookingSystem: true,
              securityLevel: area.level
            }
          });

          // Create voice zone with professional settings
          socialManager.createVoiceZone(
            {
              min: { x: area.position.x - 4, y: 0, z: area.position.z - 4 },
              max: { x: area.position.x + 4, y: 3, z: area.position.z + 4 }
            },
            { maxPlayers: area.capacity, spatialAudio: true }
          );
        });
      },
      cleanupFunction: () => console.log('Cleaning up corporate lobby'),
      config: {
        theme: 'professional-corporate',
        maxPlayers: 50,
        allowEditing: false, // Controlled corporate environment
        customProperties: {
          securityEnabled: true,
          recordSessions: true,
          requireAuthentication: true
        }
      }
    };

    // Leadership training room (remix of learning center)
    const leadershipTraining: RoomTemplate = {
      id: 'leadership-training',
      displayName: 'Leadership Development Center',
      description: 'Interactive leadership and management training programs',
      category: RoomCategory.EDUCATIONAL,
      dependencies: ['corporate-lobby'],
      setupFunction: async () => {
        // Scenario simulation areas
        const scenarios = [
          { id: 'conflict-resolution', position: { x: -6, y: 0, z: 0 } },
          { id: 'team-building', position: { x: 6, y: 0, z: 0 } },
          { id: 'crisis-management', position: { x: 0, y: 0, z: 6 } },
          { id: 'performance-review', position: { x: 0, y: 0, z: -6 } }
        ];

        scenarios.forEach(scenario => {
          const simulationArea = assetSpawner.spawnAsset('leadership-simulator', scenario.position, {
            properties: {
              scenarioType: scenario.id,
              difficultyLevels: ['beginner', 'intermediate', 'advanced', 'expert'],
              rolePlayEnabled: true,
              aiActors: true
            }
          });

          // Create role-specific assets
          assetSpawner.createSpawnerPad(
            { x: scenario.position.x + 3, y: 0.5, z: scenario.position.z },
            ['manager-toolkit', 'hr-handbook', 'performance-metrics'],
            { maxAssets: 5 }
          );
        });
      },
      cleanupFunction: () => console.log('Cleaning up leadership training'),
      config: {
        theme: 'executive-training',
        maxPlayers: 20,
        allowEditing: false,
        customProperties: {
          trackProgress: true,
          certificateAwarding: true,
          managerOnlyAccess: false
        }
      }
    };

    // Add rooms to hub
    this.hub.addCustomRoom(corporateLobby);
    this.hub.addCustomRoom(leadershipTraining);

    // Create corporate training tutorials
    const leadershipTutorial: Tutorial = {
      id: 'leadership-essentials',
      title: 'Leadership Essentials for New Managers',
      description: 'Learn core leadership skills through interactive scenarios',
      category: 'intermediate',
      estimatedTime: '45 minutes',
      steps: [
        {
          id: 'active-listening',
          title: 'Practice Active Listening',
          description: 'Engage in a role-play scenario focused on active listening skills',
          validation: (data: any) => data.listeningScore >= 80,
          successFeedback: 'Excellent listening skills demonstrated!'
        },
        {
          id: 'conflict-resolution',
          title: 'Resolve Team Conflict',
          description: 'Navigate a simulated team conflict using de-escalation techniques',
          validation: (data: any) => data.conflictResolved === true,
          successFeedback: 'Great conflict resolution! Your team is working together again.'
        }
      ]
    };

    console.log('🏢 Corporate Training Hub remix complete!');
  }
}

/**
 * Example 3: Gaming Tournament Arena
 * Transform into competitive esports and gaming hub
 */
export class GamingTournamentRemix {
  private hub: CreatorsToolkitHub;

  constructor() {
    this.hub = new CreatorsToolkitHub();
  }

  async createTournamentArena(): Promise<void> {
    console.log('🎮 Creating Gaming Tournament Arena...');

    const { roomManager, socialManager, assetSpawner } = this.hub.getManagers();

    // Main tournament arena
    const tournamentArena: RoomTemplate = {
      id: 'tournament-arena',
      displayName: 'Esports Tournament Arena',
      description: 'Competitive gaming hub with tournaments, streaming, and spectator areas',
      category: RoomCategory.GAMES,
      dependencies: ['central-plaza'],
      setupFunction: async () => {
        // Central tournament stage (remix of auction stage)
        const tournamentStage = assetSpawner.spawnAsset('tournament-stage', 
          { x: 0, y: 1, z: 0 }, {
          properties: {
            maxCompetitors: 16,
            gameTypes: ['puzzle', 'racing', 'strategy', 'skill'],
            streamingEnabled: true,
            spectatorMode: true
          }
        });

        // Player stations in competitive arrangement
        const stationPositions = this.generateCompetitiveLayout(8);
        stationPositions.forEach((pos, index) => {
          const gamingStation = assetSpawner.spawnAsset('gaming-station', pos, {
            properties: {
              stationNumber: index + 1,
              peripherals: ['controller', 'headset', 'display'],
              performance: 'high-end',
              recordingCapable: true
            }
          });
        });

        // Spectator areas with stadium seating
        const spectatorTiers = [
          { tier: 'vip', position: { x: 0, y: 3, z: -8 }, capacity: 12 },
          { tier: 'general', position: { x: 0, y: 2, z: -12 }, capacity: 20 },
          { tier: 'overflow', position: { x: 0, y: 1, z: -16 }, capacity: 30 }
        ];

        spectatorTiers.forEach(tier => {
          const seating = assetSpawner.spawnAsset(`spectator-${tier.tier}`, tier.position, {
            properties: {
              capacity: tier.capacity,
              tier: tier.tier,
              viewQuality: tier.tier === 'vip' ? 'premium' : 'standard',
              cheering: true
            }
          });

          // Voice zone for spectators
          socialManager.createVoiceZone(
            {
              min: { x: tier.position.x - 8, y: tier.position.y - 1, z: tier.position.z - 2 },
              max: { x: tier.position.x + 8, y: tier.position.y + 1, z: tier.position.z + 2 }
            },
            { maxPlayers: tier.capacity, spatialAudio: false } // Broadcast audio for spectators
          );
        });

        // Streaming and broadcast center
        const broadcastCenter = assetSpawner.spawnAsset('broadcast-center', 
          { x: 10, y: 2, z: 0 }, {
          properties: {
            cameras: ['overhead', 'player-cams', 'audience'],
            streaming: ['twitch', 'youtube', 'discord'],
            commentary: true,
            replay: true
          }
        });
      },
      cleanupFunction: () => console.log('Cleaning up tournament arena'),
      config: {
        theme: 'esports-arena',
        maxPlayers: 100, // High capacity for tournaments
        allowEditing: false,
        customProperties: {
          tournamentMode: true,
          spectatorSupport: true,
          streamingIntegration: true,
          leaderboards: true
        }
      }
    };

    // Training rooms (remix of various spaces)
    const trainingComplex: RoomTemplate = {
      id: 'gaming-training-complex',
      displayName: 'Pro Gaming Training Complex',
      description: 'Practice areas and coaching facilities for competitive gamers',
      category: RoomCategory.GAMES,
      dependencies: ['tournament-arena'],
      setupFunction: async () => {
        // Individual practice booths
        const practicePositions = [
          { x: -8, y: 0, z: -8 }, { x: -4, y: 0, z: -8 },
          { x: 4, y: 0, z: -8 }, { x: 8, y: 0, z: -8 },
          { x: -8, y: 0, z: 8 }, { x: -4, y: 0, z: 8 },
          { x: 4, y: 0, z: 8 }, { x: 8, y: 0, z: 8 }
        ];

        practicePositions.forEach((pos, index) => {
          const practiceBooth = assetSpawner.spawnAsset('practice-booth', pos, {
            properties: {
              boothNumber: index + 1,
              privacy: 'soundproof',
              recording: true,
              analytics: true
            }
          });
        });

        // Team strategy room (remix of collaboration space)
        const strategyRoom = assetSpawner.spawnAsset('strategy-room', 
          { x: 0, y: 0, z: 0 }, {
          properties: {
            capacity: 8,
            whiteboards: 3,
            gameAnalysis: true,
            replaySystem: true
          }
        });

        // Coach observation deck
        const coachDeck = assetSpawner.spawnAsset('coach-observation-deck', 
          { x: 0, y: 4, z: 0 }, {
          properties: {
            overviewCamera: true,
            communicationSystem: true,
            performanceMetrics: true
          }
        });
      },
      cleanupFunction: () => console.log('Cleaning up training complex'),
      config: {
        theme: 'training-facility',
        maxPlayers: 20,
        allowEditing: true,
        customProperties: {
          coachingMode: true,
          performanceTracking: true,
          teamManagement: true
        }
      }
    };

    this.hub.addCustomRoom(tournamentArena);
    this.hub.addCustomRoom(trainingComplex);

    console.log('🏆 Gaming Tournament Arena remix complete!');
  }

  private generateCompetitiveLayout(playerCount: number): Vec3[] {
    const positions: Vec3[] = [];
    const radius = 6;
    
    for (let i = 0; i < playerCount; i++) {
      const angle = (i / playerCount) * Math.PI * 2;
      positions.push({
        x: Math.cos(angle) * radius,
        y: 0,
        z: Math.sin(angle) * radius
      });
    }
    
    return positions;
  }
}

/**
 * Example 4: Virtual Museum & Cultural Center
 * Transform into educational cultural experience
 */
export class MuseumRemix {
  private hub: CreatorsToolkitHub;

  constructor() {
    this.hub = new CreatorsToolkitHub();
  }

  async createVirtualMuseum(): Promise<void> {
    console.log('🏛️ Creating Virtual Museum & Cultural Center...');

    const { assetSpawner, socialManager } = this.hub.getManagers();

    const museum: RoomTemplate = {
      id: 'virtual-museum',
      displayName: 'Interactive Cultural Museum',
      description: 'Explore history, art, and culture through immersive interactive exhibits',
      category: RoomCategory.EDUCATIONAL,
      dependencies: ['central-plaza'],
      setupFunction: async () => {
        // Historical timeline corridor
        const timelinePeriods = [
          'ancient-civilizations', 'medieval-era', 'renaissance', 
          'industrial-revolution', 'modern-era', 'digital-age'
        ];

        timelinePeriods.forEach((period, index) => {
          const timelinePosition = {
            x: (index - timelinePeriods.length/2) * 8,
            y: 0,
            z: -10
          };

          const exhibit = assetSpawner.spawnAsset('timeline-exhibit', timelinePosition, {
            properties: {
              period,
              interactiveElements: ['artifacts', 'documents', 'simulations'],
              audioNarration: true,
              multiLanguage: true
            }
          });
        });

        // Interactive artifact stations (remix of cooking stations)
        const artifactStations = [
          { type: 'archaeology', position: { x: -10, y: 0, z: 0 } },
          { type: 'paleontology', position: { x: 10, y: 0, z: 0 } },
          { type: 'anthropology', position: { x: 0, y: 0, z: 10 } }
        ];

        artifactStations.forEach(station => {
          const interactiveStation = assetSpawner.spawnAsset('artifact-station', station.position, {
            properties: {
              stationType: station.type,
              tools: ['magnifying-glass', 'measurement-tools', 'analysis-kit'],
              specimens: this.getSpecimensByType(station.type),
              educationalContent: true
            }
          });
        });

        // Cultural performance amphitheater (remix of auction house)
        const amphitheater = assetSpawner.spawnAsset('cultural-amphitheater', 
          { x: 0, y: 0, z: 15 }, {
          properties: {
            performances: ['traditional-music', 'cultural-dance', 'storytelling'],
            seatingCapacity: 50,
            recordingEnabled: true,
            scheduleRotation: true
          }
        });
      },
      cleanupFunction: () => console.log('Cleaning up virtual museum'),
      config: {
        theme: 'classical-museum',
        maxPlayers: 40,
        allowEditing: false, // Curated museum experience
        customProperties: {
          educationalMode: true,
          multiLanguage: true,
          accessibilityFeatures: true
        }
      }
    };

    this.hub.addCustomRoom(museum);
    console.log('🏺 Virtual Museum remix complete!');
  }

  private getSpecimensByType(type: string): string[] {
    const specimens: Record<string, string[]> = {
      archaeology: ['pottery-shards', 'ancient-coins', 'stone-tools'],
      paleontology: ['fossils', 'dinosaur-bones', 'amber-specimens'],
      anthropology: ['cultural-artifacts', 'traditional-clothing', 'ceremonial-objects']
    };
    
    return specimens[type] || [];
  }
}

/**
 * Remix utility functions
 */
export class RemixUtilities {
  /**
   * Quick room transformation helper
   */
  static transformRoom(originalRoom: RoomTemplate, transformations: RoomTransformation): RoomTemplate {
    return {
      ...originalRoom,
      id: transformations.newId || `${originalRoom.id}-remix`,
      displayName: transformations.newDisplayName || `${originalRoom.displayName} (Remixed)`,
      description: transformations.newDescription || originalRoom.description,
      theme: transformations.newTheme || originalRoom.config.theme,
      setupFunction: transformations.newSetupFunction || originalRoom.setupFunction,
      config: {
        ...originalRoom.config,
        ...transformations.configOverrides
      }
    };
  }

  /**
   * Asset library mixer - combine assets from multiple sources
   */
  static mixAssetLibraries(...libraries: AssetTemplate[][]): AssetTemplate[] {
    const combinedLibrary: AssetTemplate[] = [];
    
    libraries.forEach(library => {
      library.forEach(asset => {
        // Check for duplicates and merge if necessary
        const existingAsset = combinedLibrary.find(a => a.id === asset.id);
        if (!existingAsset) {
          combinedLibrary.push({
            ...asset,
            tags: [...asset.tags, 'remixed', 'community-contribution']
          });
        }
      });
    });
    
    return combinedLibrary;
  }

  /**
   * Tutorial chain builder for complex remixes
   */
  static buildTutorialChain(baseTutorial: Tutorial, additionalSteps: any[]): Tutorial {
    return {
      ...baseTutorial,
      id: `${baseTutorial.id}-extended`,
      title: `${baseTutorial.title} - Extended Edition`,
      steps: [
        ...baseTutorial.steps,
        ...additionalSteps
      ]
    };
  }
}

/**
 * Supporting interfaces for remix examples
 */
interface ChemicalReactionResult {
  success: boolean;
  product: string | null;
  reactionName: string;
  reactionType: string;
  educationalNote: string;
  safetyNotes: string[];
}

interface RoomTransformation {
  newId?: string;
  newDisplayName?: string;
  newDescription?: string;
  newTheme?: string;
  newSetupFunction?: () => void;
  configOverrides?: any;
}

/**
 * Export all remix examples for easy access
 */
export const RemixExamples = {
  ScienceLabRemix,
  CorporateTrainingRemix,
  GamingTournamentRemix,
  MuseumRemix,
  RemixUtilities
};

// Example usage documentation
export const REMIX_USAGE_EXAMPLES = `
// Example 1: Create a Science Lab
const scienceLab = new ScienceLabRemix();
await scienceLab.createScienceLab();

// Example 2: Corporate Training Environment
const corporateHub = new CorporateTrainingRemix();
await corporateHub.createCorporateTrainingHub();

// Example 3: Gaming Tournament Arena
const gamingArena = new GamingTournamentRemix();
await gamingArena.createTournamentArena();

// Example 4: Cultural Museum
const museum = new MuseumRemix();
await museum.createVirtualMuseum();

// Quick transformation using utilities
const remixedRoom = RemixUtilities.transformRoom(originalRoom, {
  newId: 'my-custom-room',
  newDisplayName: 'My Amazing Custom Room',
  configOverrides: { maxPlayers: 50 }
});
`;

console.log('🎨 Advanced Remix Examples loaded! Ready to showcase toolkit flexibility.');