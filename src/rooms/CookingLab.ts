/**
 * Cooking Lab - Physics-Based Interactive Room
 * Inspired by winning "Let Me Cook!" mechanics
 * Showcases advanced physics simulation and collaborative gameplay
 */

import { 
  RoomTemplate, 
  RoomCategory, 
  Entity, 
  Vec3, 
  PhysicsConfig, 
  Player, 
  EventEmitter, 
  EventHandler 
} from '../types/core.js';
import { AssetSpawner } from '../managers/AssetSpawner.js';

export class CookingLab implements EventEmitter {
  private eventHandlers: Map<string, Set<EventHandler>> = new Map();
  private cookingStations: Map<string, CookingStation> = new Map();
  private ingredients: Map<string, Ingredient> = new Map();
  private recipes: Map<string, Recipe> = new Map();
  private activeRecipes: Map<string, ActiveRecipe> = new Map();
  private assetSpawner: AssetSpawner;

  constructor(assetSpawner: AssetSpawner) {
    this.assetSpawner = assetSpawner;
    this.initializeIngredients();
    this.initializeRecipes();
  }

  /**
   * Get the room template for the Cooking Lab
   */
  getRoomTemplate(): RoomTemplate {
    return {
      id: 'cooking-lab',
      displayName: 'Physics Cooking Lab',
      description: 'Interactive cooking experience with physics-based ingredient combination',
      category: RoomCategory.PHYSICS,
      dependencies: ['central-plaza'],
      setupFunction: () => this.setupRoom(),
      cleanupFunction: () => this.cleanupRoom(),
      config: {
        theme: 'modern-kitchen',
        maxPlayers: 8,
        allowEditing: true,
        customProperties: {
          enablePhysics: true,
          ingredientRespawnTime: 30000,
          maxIngredientsPerPlayer: 10
        }
      },
      previewImage: 'assets/cooking-lab-preview.png',
      tutorialSteps: [
        {
          id: 'grab-ingredient',
          title: 'Pick Up Ingredients',
          description: 'Use grab controls to pick up ingredients from the spawners',
          validation: (player: Player) => this.hasPlayerGrabbedIngredient(player.id)
        },
        {
          id: 'combine-ingredients',
          title: 'Create Your First Recipe',
          description: 'Combine ingredients in a cooking pot to discover recipes',
          validation: (player: Player) => this.hasPlayerCreatedRecipe(player.id)
        }
      ]
    };
  }

  /**
   * Setup the cooking lab room
   */
  setupRoom(): void {
    console.log('🍳 Setting up Cooking Lab...');
    
    // Create cooking stations
    this.createCookingStations();
    
    // Setup ingredient spawners
    this.createIngredientSpawners();
    
    // Create recipe discovery board
    this.createRecipeBoard();
    
    // Setup collaborative cooking areas
    this.createCollaborativeCookingArea();
    
    this.emit('roomSetup', { roomId: 'cooking-lab' });
  }

  /**
   * Create multiple cooking stations for collaborative cooking
   */
  private createCookingStations(): void {
    const stationPositions = [
      { x: -5, y: 0, z: 0 },
      { x: 0, y: 0, z: 0 },
      { x: 5, y: 0, z: 0 },
      { x: -5, y: 0, z: -5 },
      { x: 0, y: 0, z: -5 },
      { x: 5, y: 0, z: -5 }
    ];

    stationPositions.forEach((position, index) => {
      const stationId = `station_${index + 1}`;
      
      const station: CookingStation = {
        id: stationId,
        position,
        maxCooks: 2,
        currentCooks: new Set(),
        equipment: new Map(),
        activeRecipes: new Set(),
        isActive: true
      };

      // Add cooking pot
      const pot = this.assetSpawner.spawnAsset('cooking-pot', position, {
        physics: {
          mass: 5,
          friction: 0.8,
          bounciness: 0.1,
          isKinematic: false
        },
        interactive: true,
        properties: {
          capacity: 5,
          heatLevel: 0,
          contents: []
        }
      });

      station.equipment.set('pot', pot);

      // Add stove
      const stove = this.assetSpawner.spawnAsset('cooking-stove', 
        { x: position.x, y: position.y - 0.5, z: position.z }, {
        physics: { mass: 50, friction: 1, bounciness: 0, isKinematic: true },
        interactive: true,
        properties: {
          temperature: 20, // Celsius
          isOn: false,
          maxTemperature: 300
        }
      });

      station.equipment.set('stove', stove);

      // Add utensils spawner
      const utensilSpawner = this.assetSpawner.createSpawnerPad(
        { x: position.x + 1, y: position.y + 0.5, z: position.z },
        ['wooden-spoon', 'chef-knife', 'mixing-bowl', 'measuring-cup'],
        { maxAssets: 3, spawnOffset: { x: 0, y: 0.2, z: 0 } }
      );

      station.equipment.set('utensils', utensilSpawner);

      this.cookingStations.set(stationId, station);
      console.log(`👨‍🍳 Created cooking station: ${stationId}`);
    });
  }

  /**
   * Create ingredient spawners around the room
   */
  private createIngredientSpawners(): void {
    const spawnerConfig = [
      { position: { x: -8, y: 1, z: 2 }, ingredients: ['tomato', 'onion', 'carrot'] },
      { position: { x: 8, y: 1, z: 2 }, ingredients: ['chicken', 'beef', 'fish'] },
      { position: { x: -8, y: 1, z: -8 }, ingredients: ['flour', 'sugar', 'butter'] },
      { position: { x: 8, y: 1, z: -8 }, ingredients: ['herbs', 'spices', 'oil'] }
    ];

    spawnerConfig.forEach((config, index) => {
      const spawner = this.assetSpawner.createSpawnerPad(
        config.position,
        config.ingredients,
        {
          maxAssets: 15,
          spawnOffset: { x: 0, y: 0.5, z: 0 },
          requirePermission: false
        }
      );

      // Add auto-respawn logic
      spawner.components.set('autoRespawn', {
        interval: 30000, // 30 seconds
        maxActive: 10,
        ingredientTypes: config.ingredients
      });

      console.log(`🥕 Created ingredient spawner ${index + 1}`);
    });
  }

  /**
   * Create recipe discovery board
   */
  private createRecipeBoard(): void {
    const boardPosition = { x: 0, y: 2, z: -10 };
    
    const recipeBoard = this.assetSpawner.spawnAsset('recipe-board', boardPosition, {
      interactive: true,
      properties: {
        discoveredRecipes: new Set(),
        totalRecipes: this.recipes.size,
        displayMode: 'grid'
      }
    });

    // Add recipe discovery logic
    recipeBoard.components.set('recipeDisplay', {
      onRecipeDiscovered: (recipeId: string, playerId: string) => {
        this.unlockRecipe(recipeId, playerId);
      },
      onRecipeViewed: (recipeId: string, playerId: string) => {
        this.showRecipeDetails(recipeId, playerId);
      }
    });

    console.log('📋 Created recipe discovery board');
  }

  /**
   * Create collaborative cooking area
   */
  private createCollaborativeCookingArea(): void {
    const centerPosition = { x: 0, y: 0, z: -15 };
    
    // Large collaborative pot
    const megaPot = this.assetSpawner.spawnAsset('mega-cooking-pot', centerPosition, {
      physics: {
        mass: 20,
        friction: 1,
        bounciness: 0,
        isKinematic: true
      },
      interactive: true,
      properties: {
        capacity: 20,
        requiresMultipleCooks: true,
        minCooks: 3,
        contents: [],
        collaborativeRecipes: ['feast', 'community-soup', 'mega-cake']
      }
    });

    // Surrounding prep stations
    const prepPositions = [
      { x: -3, y: 0, z: -12 },
      { x: 3, y: 0, z: -12 },
      { x: -3, y: 0, z: -18 },
      { x: 3, y: 0, z: -18 }
    ];

    prepPositions.forEach((position, index) => {
      this.assetSpawner.spawnAsset('prep-station', position, {
        interactive: true,
        properties: {
          linkedToPot: megaPot.id,
          prepType: ['chop', 'mix', 'season', 'garnish'][index]
        }
      });
    });

    console.log('🍲 Created collaborative cooking area');
  }

  /**
   * Handle ingredient combination
   */
  combineIngredients(ingredients: string[], cookingMethod: string): CombinationResult {
    const sortedIngredients = ingredients.sort();
    const combinationKey = `${sortedIngredients.join('+')}_${cookingMethod}`;
    
    // Check for exact recipe match
    for (const [recipeId, recipe] of this.recipes) {
      if (this.ingredientsMatch(sortedIngredients, recipe.ingredients) && 
          recipe.cookingMethod === cookingMethod) {
        return {
          success: true,
          result: 'recipe',
          recipeId,
          recipe,
          message: `You discovered: ${recipe.name}!`,
          experienceGained: recipe.difficulty * 10
        };
      }
    }

    // Check for partial matches or creative combinations
    const partialMatches = this.findPartialRecipeMatches(sortedIngredients, cookingMethod);
    if (partialMatches.length > 0) {
      return {
        success: true,
        result: 'partial',
        suggestions: partialMatches,
        message: 'Interesting combination! Try adding: ' + partialMatches[0].missingIngredients.join(', '),
        experienceGained: 2
      };
    }

    // Creative combination - not a recipe but still edible
    return {
      success: true,
      result: 'creative',
      creativeDish: {
        name: this.generateCreativeDishName(sortedIngredients),
        description: 'A unique culinary creation',
        rating: this.calculateCreativeRating(sortedIngredients)
      },
      message: 'You created something unique!',
      experienceGained: 5
    };
  }

  /**
   * Handle player joining cooking station
   */
  joinCookingStation(playerId: string, stationId: string): boolean {
    const station = this.cookingStations.get(stationId);
    if (!station || station.currentCooks.size >= station.maxCooks) {
      return false;
    }

    station.currentCooks.add(playerId);
    this.emit('playerJoinedStation', { playerId, stationId, station });
    
    return true;
  }

  /**
   * Handle player leaving cooking station
   */
  leaveCookingStation(playerId: string, stationId: string): void {
    const station = this.cookingStations.get(stationId);
    if (station) {
      station.currentCooks.delete(playerId);
      this.emit('playerLeftStation', { playerId, stationId, station });
    }
  }

  /**
   * Get cooking statistics for analytics
   */
  getCookingStats(): CookingStats {
    return {
      totalStations: this.cookingStations.size,
      activeStations: Array.from(this.cookingStations.values())
        .filter(station => station.currentCooks.size > 0).length,
      totalRecipes: this.recipes.size,
      discoveredRecipes: new Set(Array.from(this.activeRecipes.keys())).size,
      ingredientTypes: this.ingredients.size,
      collaborativeRecipesActive: Array.from(this.activeRecipes.values())
        .filter(recipe => recipe.isCollaborative).length
    };
  }

  /**
   * Initialize ingredient database
   */
  private initializeIngredients(): void {
    const ingredientData: Partial<Ingredient>[] = [
      // Vegetables
      { id: 'tomato', name: 'Tomato', category: 'vegetable', freshness: 100, nutrition: 8 },
      { id: 'onion', name: 'Onion', category: 'vegetable', freshness: 100, nutrition: 6 },
      { id: 'carrot', name: 'Carrot', category: 'vegetable', freshness: 100, nutrition: 7 },
      { id: 'potato', name: 'Potato', category: 'vegetable', freshness: 100, nutrition: 12 },
      
      // Proteins
      { id: 'chicken', name: 'Chicken Breast', category: 'protein', freshness: 100, nutrition: 25 },
      { id: 'beef', name: 'Ground Beef', category: 'protein', freshness: 100, nutrition: 20 },
      { id: 'fish', name: 'Fresh Fish', category: 'protein', freshness: 100, nutrition: 22 },
      
      // Pantry
      { id: 'flour', name: 'All-Purpose Flour', category: 'pantry', freshness: 100, nutrition: 5 },
      { id: 'sugar', name: 'Sugar', category: 'pantry', freshness: 100, nutrition: 4 },
      { id: 'butter', name: 'Butter', category: 'dairy', freshness: 100, nutrition: 11 },
      
      // Seasonings
      { id: 'herbs', name: 'Fresh Herbs', category: 'seasoning', freshness: 100, nutrition: 2 },
      { id: 'spices', name: 'Mixed Spices', category: 'seasoning', freshness: 100, nutrition: 1 },
      { id: 'oil', name: 'Cooking Oil', category: 'pantry', freshness: 100, nutrition: 9 }
    ];

    ingredientData.forEach(data => {
      const ingredient: Ingredient = {
        ...data,
        physics: {
          mass: 0.5,
          friction: 0.6,
          bounciness: 0.3,
          isKinematic: false
        },
        cookingProperties: {
          cookingTime: Math.random() * 10 + 5,
          optimalTemperature: Math.random() * 100 + 50,
          textureChange: ['soft', 'crispy', 'tender'][Math.floor(Math.random() * 3)]
        }
      } as Ingredient;
      
      this.ingredients.set(ingredient.id, ingredient);
    });

    console.log(`🥘 Initialized ${this.ingredients.size} ingredients`);
  }

  /**
   * Initialize recipe database
   */
  private initializeRecipes(): void {
    const recipeData: Recipe[] = [
      {
        id: 'tomato-soup',
        name: 'Classic Tomato Soup',
        description: 'A warm and comforting tomato soup',
        ingredients: ['tomato', 'onion', 'herbs'],
        cookingMethod: 'simmer',
        cookingTime: 20,
        difficulty: 1,
        servings: 4,
        nutritionValue: 25,
        isCollaborative: false
      },
      {
        id: 'beef-stew',
        name: 'Hearty Beef Stew',
        description: 'Rich stew with tender beef and vegetables',
        ingredients: ['beef', 'potato', 'carrot', 'onion'],
        cookingMethod: 'braise',
        cookingTime: 45,
        difficulty: 2,
        servings: 6,
        nutritionValue: 45,
        isCollaborative: false
      },
      {
        id: 'community-feast',
        name: 'Community Feast',
        description: 'A large collaborative meal for everyone',
        ingredients: ['chicken', 'beef', 'potato', 'carrot', 'onion', 'herbs', 'spices'],
        cookingMethod: 'roast',
        cookingTime: 60,
        difficulty: 4,
        servings: 15,
        nutritionValue: 80,
        isCollaborative: true
      }
    ];

    recipeData.forEach(recipe => {
      this.recipes.set(recipe.id, recipe);
    });

    console.log(`📚 Initialized ${this.recipes.size} recipes`);
  }

  /**
   * Utility methods
   */
  private ingredientsMatch(provided: string[], required: string[]): boolean {
    if (provided.length !== required.length) return false;
    return provided.every((ingredient, index) => ingredient === required[index]);
  }

  private findPartialRecipeMatches(ingredients: string[], cookingMethod: string): PartialRecipeMatch[] {
    const matches: PartialRecipeMatch[] = [];
    
    for (const [recipeId, recipe] of this.recipes) {
      if (recipe.cookingMethod !== cookingMethod) continue;
      
      const matching = ingredients.filter(ing => recipe.ingredients.includes(ing));
      const missing = recipe.ingredients.filter(ing => !ingredients.includes(ing));
      
      if (matching.length >= recipe.ingredients.length * 0.6 && missing.length <= 2) {
        matches.push({
          recipeId,
          recipe,
          matchingIngredients: matching,
          missingIngredients: missing,
          matchPercentage: (matching.length / recipe.ingredients.length) * 100
        });
      }
    }
    
    return matches.sort((a, b) => b.matchPercentage - a.matchPercentage);
  }

  private generateCreativeDishName(ingredients: string[]): string {
    const adjectives = ['Creative', 'Unique', 'Experimental', 'Fusion', 'Artistic'];
    const bases = ['Medley', 'Mix', 'Combination', 'Creation', 'Dish'];
    
    const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
    const base = bases[Math.floor(Math.random() * bases.length)];
    
    return `${adj} ${ingredients[0]} ${base}`;
  }

  private calculateCreativeRating(ingredients: string[]): number {
    // Simple rating based on ingredient variety and rarity
    return Math.min(5, Math.max(1, ingredients.length * 0.8 + Math.random() * 2));
  }

  private unlockRecipe(recipeId: string, playerId: string): void {
    this.emit('recipeUnlocked', { recipeId, playerId });
  }

  private showRecipeDetails(recipeId: string, playerId: string): void {
    const recipe = this.recipes.get(recipeId);
    if (recipe) {
      this.emit('recipeDetailsShown', { recipe, playerId });
    }
  }

  private hasPlayerGrabbedIngredient(playerId: string): boolean {
    // In a real implementation, you'd track player interactions
    return true; // Simplified for demo
  }

  private hasPlayerCreatedRecipe(playerId: string): boolean {
    // In a real implementation, you'd track successful recipe creation
    return true; // Simplified for demo
  }

  /**
   * Cleanup room resources
   */
  private cleanupRoom(): void {
    this.cookingStations.clear();
    this.activeRecipes.clear();
    console.log('🧹 Cleaned up Cooking Lab');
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
 * Cooking Lab specific interfaces
 */
export interface CookingStation {
  id: string;
  position: Vec3;
  maxCooks: number;
  currentCooks: Set<string>;
  equipment: Map<string, Entity>;
  activeRecipes: Set<string>;
  isActive: boolean;
}

export interface Ingredient {
  id: string;
  name: string;
  category: 'vegetable' | 'protein' | 'dairy' | 'pantry' | 'seasoning';
  freshness: number; // 0-100
  nutrition: number;
  physics: PhysicsConfig;
  cookingProperties: {
    cookingTime: number;
    optimalTemperature: number;
    textureChange: string;
  };
}

export interface Recipe {
  id: string;
  name: string;
  description: string;
  ingredients: string[];
  cookingMethod: string;
  cookingTime: number; // minutes
  difficulty: number; // 1-5
  servings: number;
  nutritionValue: number;
  isCollaborative: boolean;
}

export interface ActiveRecipe {
  recipeId: string;
  chefs: Set<string>;
  startTime: number;
  currentStep: number;
  isCollaborative: boolean;
  stationId: string;
}

export interface CombinationResult {
  success: boolean;
  result: 'recipe' | 'partial' | 'creative' | 'failure';
  recipeId?: string;
  recipe?: Recipe;
  creativeDish?: {
    name: string;
    description: string;
    rating: number;
  };
  suggestions?: PartialRecipeMatch[];
  message: string;
  experienceGained: number;
}

export interface PartialRecipeMatch {
  recipeId: string;
  recipe: Recipe;
  matchingIngredients: string[];
  missingIngredients: string[];
  matchPercentage: number;
}

export interface CookingStats {
  totalStations: number;
  activeStations: number;
  totalRecipes: number;
  discoveredRecipes: number;
  ingredientTypes: number;
  collaborativeRecipesActive: number;
}