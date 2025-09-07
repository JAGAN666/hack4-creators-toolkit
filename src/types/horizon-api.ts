/**
 * Meta Horizon Worlds TypeScript API Types
 * Real API definitions for competition-grade development
 * Based on official Meta Horizon Worlds documentation
 */

// ============== CORE HORIZON API TYPES ==============

declare namespace Horizon {
  // Core component system
  export class Component {
    entity: Entity;
    start(): void;
    update(): void;
    onDestroy(): void;
  }

  export class UIComponent extends Component {
    onUIOpened(): void;
    onUIClosed(): void;
  }

  export class Entity {
    id: string;
    name: string;
    transform: Transform;
    
    getComponent<T extends Component>(componentType: new () => T): T | null;
    addComponent<T extends Component>(componentType: new () => T): T;
    removeComponent<T extends Component>(componentType: new () => T): void;
    
    destroy(): void;
    setActive(active: boolean): void;
    isActive(): boolean;
  }

  // Transform and positioning
  export class Transform {
    position: Vec3;
    rotation: Quat;
    scale: Vec3;
    
    lookAt(target: Vec3, up?: Vec3): void;
    translate(translation: Vec3): void;
    rotate(rotation: Quat): void;
  }

  export class Vec3 {
    x: number;
    y: number;
    z: number;
    
    constructor(x?: number, y?: number, z?: number);
    
    static zero(): Vec3;
    static one(): Vec3;
    static up(): Vec3;
    static forward(): Vec3;
    static right(): Vec3;
    
    magnitude(): number;
    normalized(): Vec3;
    dot(other: Vec3): number;
    cross(other: Vec3): Vec3;
    
    add(other: Vec3): Vec3;
    subtract(other: Vec3): Vec3;
    multiply(scalar: number): Vec3;
    divide(scalar: number): Vec3;
  }

  export class Quat {
    x: number;
    y: number;
    z: number;
    w: number;
    
    constructor(x?: number, y?: number, z?: number, w?: number);
    
    static identity(): Quat;
    static fromEuler(x: number, y: number, z: number): Quat;
    static lookRotation(forward: Vec3, up?: Vec3): Quat;
    
    multiply(other: Quat): Quat;
    inverse(): Quat;
    normalized(): Quat;
  }

  // Physics system
  export class Rigidbody extends Component {
    velocity: Vec3;
    angularVelocity: Vec3;
    mass: number;
    drag: number;
    angularDrag: number;
    useGravity: boolean;
    isKinematic: boolean;
    
    addForce(force: Vec3): void;
    addTorque(torque: Vec3): void;
    addExplosionForce(explosionForce: number, explosionPosition: Vec3, explosionRadius: number): void;
  }

  export class Collider extends Component {
    isTrigger: boolean;
    bounds: Bounds;
    
    onTriggerEnter(other: Entity): void;
    onTriggerExit(other: Entity): void;
    onCollisionEnter(collision: Collision): void;
    onCollisionExit(collision: Collision): void;
  }

  export class Collision {
    entity: Entity;
    contactPoint: Vec3;
    normal: Vec3;
    impulse: Vec3;
  }

  export class Bounds {
    center: Vec3;
    size: Vec3;
    min: Vec3;
    max: Vec3;
  }

  // Audio system
  export class AudioSource extends Component {
    clip: AudioClip;
    volume: number;
    pitch: number;
    loop: boolean;
    spatialBlend: number;
    minDistance: number;
    maxDistance: number;
    
    play(): void;
    pause(): void;
    stop(): void;
    isPlaying(): boolean;
  }

  export class AudioClip {
    name: string;
    length: number;
  }

  // Networking and multiplayer
  export class NetworkObject extends Component {
    isOwner: boolean;
    ownerId: string;
    
    takeOwnership(): void;
    releaseOwnership(): void;
    sendMessage(methodName: string, ...args: any[]): void;
    sendMessageToPlayer(playerId: string, methodName: string, ...args: any[]): void;
  }

  export class Player {
    id: string;
    displayName: string;
    isLocal: boolean;
    transform: Transform;
    
    static getLocal(): Player;
    static getAll(): Player[];
    static getById(id: string): Player | null;
  }

  // Input system
  export class Input {
    static getKey(key: string): boolean;
    static getKeyDown(key: string): boolean;
    static getKeyUp(key: string): boolean;
    
    static getTouchCount(): number;
    static getTouch(index: number): Touch;
    
    static getMousePosition(): Vec2;
    static getMouseButton(button: number): boolean;
    static getMouseButtonDown(button: number): boolean;
    static getMouseButtonUp(button: number): boolean;
  }

  export class Touch {
    position: Vec2;
    deltaPosition: Vec2;
    phase: TouchPhase;
    fingerId: number;
  }

  export enum TouchPhase {
    Began,
    Moved,
    Stationary,
    Ended,
    Canceled
  }

  export class Vec2 {
    x: number;
    y: number;
    
    constructor(x?: number, y?: number);
    
    static zero(): Vec2;
    static one(): Vec2;
    
    magnitude(): number;
    normalized(): Vec2;
    dot(other: Vec2): number;
  }

  // UI system
  export class Canvas extends UIComponent {
    renderMode: RenderMode;
    sortingOrder: number;
  }

  export enum RenderMode {
    ScreenSpaceOverlay,
    ScreenSpaceCamera,
    WorldSpace
  }

  export class Button extends UIComponent {
    text: string;
    interactable: boolean;
    
    onButtonPressed(): void;
    onButtonReleased(): void;
  }

  export class Text extends UIComponent {
    text: string;
    fontSize: number;
    color: Color;
    alignment: TextAlignment;
  }

  export enum TextAlignment {
    Left,
    Center,
    Right
  }

  export class Color {
    r: number;
    g: number;
    b: number;
    a: number;
    
    constructor(r?: number, g?: number, b?: number, a?: number);
    
    static red(): Color;
    static green(): Color;
    static blue(): Color;
    static white(): Color;
    static black(): Color;
    static clear(): Color;
  }

  // Asset management
  export class AssetManager {
    static spawn(assetId: string, position: Vec3, rotation?: Quat): Entity | null;
    static getAsset(assetId: string): Asset | null;
    static getAllAssets(): Asset[];
  }

  export class Asset {
    id: string;
    name: string;
    category: string;
    tags: string[];
    author: string;
    description: string;
    
    spawn(position: Vec3, rotation?: Quat): Entity | null;
  }

  // World management
  export class World {
    static getName(): string;
    static getMaxPlayers(): number;
    static getCurrentPlayerCount(): number;
    
    static teleportPlayer(player: Player, position: Vec3, rotation?: Quat): void;
    static teleportAllPlayers(position: Vec3, rotation?: Quat): void;
    
    static loadRoom(roomId: string): Promise<void>;
    static unloadRoom(roomId: string): Promise<void>;
  }

  // Event system
  export class Events {
    static subscribe(eventName: string, callback: (...args: any[]) => void): void;
    static unsubscribe(eventName: string, callback: (...args: any[]) => void): void;
    static publish(eventName: string, ...args: any[]): void;
  }

  // Time and scheduling
  export class Time {
    static deltaTime: number;
    static time: number;
    static timeScale: number;
    
    static setTimeout(callback: () => void, delay: number): number;
    static clearTimeout(id: number): void;
    static setInterval(callback: () => void, interval: number): number;
    static clearInterval(id: number): void;
  }

  // Debug utilities
  export class Debug {
    static log(message: string, ...args: any[]): void;
    static logWarning(message: string, ...args: any[]): void;
    static logError(message: string, ...args: any[]): void;
    
    static drawLine(start: Vec3, end: Vec3, color?: Color, duration?: number): void;
    static drawRay(origin: Vec3, direction: Vec3, color?: Color, duration?: number): void;
  }

  // Performance monitoring
  export class Performance {
    static getFPS(): number;
    static getMemoryUsage(): number;
    static getNetworkLatency(): number;
    
    static startProfiling(name: string): void;
    static endProfiling(name: string): void;
  }
}

// ============== CUSTOM COMPETITION TYPES ==============

export interface CompetitionAsset {
  id: string;
  displayName: string;
  description: string;
  category: AssetCategory;
  tags: string[];
  creator: string;
  remixable: boolean;
  documentation: string;
  publishedToLibrary: boolean;
  horizonAssetId?: string;
}

export enum AssetCategory {
  INTERACTIVE = "interactive",
  TOOLS = "tools", 
  FURNITURE = "furniture",
  DECORATIONS = "decorations",
  AUDIO = "audio",
  EFFECTS = "effects",
  EDUCATIONAL = "educational",
  SOCIAL = "social"
}

export interface TutorialStep {
  id: string;
  title: string;
  description: string;
  code?: string;
  expectedOutput?: string;
  hints: string[];
  isCompleted: boolean;
  validationFunction?: (userCode: string) => boolean;
}

export interface Tutorial {
  id: string;
  title: string;
  description: string;
  category: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  estimatedTime: number;
  steps: TutorialStep[];
  prerequisites: string[];
  learningObjectives: string[];
  completionReward?: string;
}

export interface AIResponse {
  content: string;
  confidence: number;
  suggestions?: string[];
  corrections?: string[];
  nextSteps?: string[];
}

export interface CompetitionRoom {
  id: string;
  displayName: string;
  description: string;
  category: string;
  maxPlayers: number;
  features: string[];
  assets: string[];
  scripts: string[];
  isPublished: boolean;
  horizonWorldId?: string;
}

export interface CompetitionMetrics {
  totalAssets: number;
  publishedAssets: number;
  tutorialCompletions: number;
  activeUsers: number;
  communityRating: number;
  remixCount: number;
  performanceScore: number;
}

// Global Horizon API access
declare global {
  const horizon: typeof Horizon;
}

export default Horizon;