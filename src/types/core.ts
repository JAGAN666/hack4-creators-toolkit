/**
 * Core type definitions for the Creator's Toolkit Hub
 * Designed for maximum reusability and TypeScript best practices
 */

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface BoundingBox {
  min: Vec3;
  max: Vec3;
}

export interface Transform {
  position: Vec3;
  rotation: Vec3;
  scale: Vec3;
}

export interface Entity {
  id: string;
  name: string;
  transform: Transform;
  components: Map<string, any>;
  active: boolean;
}

export interface Player {
  id: string;
  displayName: string;
  transform: Transform;
  isHost: boolean;
  permissions: PlayerPermissions;
  metadata: Record<string, any>;
}

export interface PlayerPermissions {
  canEdit: boolean;
  canSpawn: boolean;
  canDelete: boolean;
  canManageRooms: boolean;
}

export interface RoomConfig {
  theme: string;
  maxPlayers: number;
  allowEditing: boolean;
  customProperties: Record<string, any>;
}

export interface RoomTemplate {
  id: string;
  displayName: string;
  description: string;
  category: RoomCategory;
  dependencies: string[];
  setupFunction: () => void;
  cleanupFunction: () => void;
  config: RoomConfig;
  previewImage?: string;
  tutorialSteps?: TutorialStep[];
}

export enum RoomCategory {
  PHYSICS = "physics",
  AUDIO = "audio", 
  VISUAL = "visual",
  SOCIAL = "social",
  EDUCATIONAL = "educational",
  GAMES = "games"
}

export interface SpawnConfig {
  transform?: Partial<Transform>;
  properties?: Record<string, any>;
  interactive?: boolean;
  physics?: PhysicsConfig;
}

export interface PhysicsConfig {
  mass: number;
  friction: number;
  bounciness: number;
  isKinematic: boolean;
}

export interface AssetTemplate {
  id: string;
  displayName: string;
  description: string;
  category: AssetCategory;
  prefabPath: string;
  thumbnailPath: string;
  tags: string[];
  creator: string;
  remixable: boolean;
  documentation?: string;
}

export enum AssetCategory {
  FURNITURE = "furniture",
  TOOLS = "tools",
  DECORATIONS = "decorations", 
  INTERACTIVE = "interactive",
  AUDIO = "audio",
  EFFECTS = "effects"
}

export interface VoiceZone {
  id: string;
  area: BoundingBox;
  maxPlayers: number;
  spatialAudio: boolean;
  participants: Set<string>;
}

export interface ActivityData {
  type: ActivityType;
  playerId: string;
  roomId: string;
  timestamp: number;
  data: Record<string, any>;
}

export enum ActivityType {
  ROOM_ENTER = "room_enter",
  ROOM_EXIT = "room_exit", 
  ASSET_SPAWN = "asset_spawn",
  TUTORIAL_COMPLETE = "tutorial_complete",
  COLLABORATION_START = "collaboration_start"
}

export interface TutorialStep {
  id: string;
  title: string;
  description: string;
  targetElement?: string;
  code?: string;
  validation?: (data: any) => boolean;
  nextStep?: string;
  successFeedback?: string;
  errorFeedback?: string;
  hint?: string;
  detailedHelp?: string;
}

export interface PerformanceMetrics {
  frameRate: number;
  memoryUsage: number;
  networkLatency: number;
  loadTime: number;
  errorCount: number;
}

export interface RemixConfig {
  allowCopy: boolean;
  allowModify: boolean;
  attribution: string;
  licenseType: LicenseType;
  dependencies: string[];
  setupInstructions: string;
}

export enum LicenseType {
  MIT = "MIT",
  CREATIVE_COMMONS = "CC",
  CUSTOM = "CUSTOM"
}

export type EventHandler<T = any> = (data: T) => void;

export interface EventEmitter {
  on<T>(event: string, handler: EventHandler<T>): void;
  off<T>(event: string, handler: EventHandler<T>): void;
  emit<T>(event: string, data: T): void;
}