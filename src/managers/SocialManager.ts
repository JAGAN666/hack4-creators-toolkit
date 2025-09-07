/**
 * Social Manager - Collaboration and Community Features
 * Handles voice zones, collaboration, and social interactions
 * Key component for fostering creator community
 */

import { 
  Player, 
  VoiceZone, 
  BoundingBox, 
  ActivityData, 
  ActivityType, 
  Entity, 
  EventEmitter, 
  EventHandler 
} from '../types/core.js';

export class SocialManager implements EventEmitter {
  private voiceZones: Map<string, VoiceZone> = new Map();
  private collaborationSessions: Map<string, CollaborationSession> = new Map();
  private playerActivities: Map<string, ActivityData[]> = new Map();
  private eventHandlers: Map<string, Set<EventHandler>> = new Map();
  private nextZoneId: number = 1;
  private nextSessionId: number = 1;

  /**
   * Create a voice zone for spatial audio communication
   * Essential for collaborative world building
   */
  createVoiceZone(area: BoundingBox, config?: VoiceZoneConfig): VoiceZone {
    const zoneId = `voice_zone_${this.nextZoneId++}`;
    
    const voiceZone: VoiceZone = {
      id: zoneId,
      area,
      maxPlayers: config?.maxPlayers || 8,
      spatialAudio: config?.spatialAudio ?? true,
      participants: new Set()
    };

    this.voiceZones.set(zoneId, voiceZone);
    this.emit('voiceZoneCreated', { voiceZone });
    
    console.log(`🎙️ Created voice zone: ${zoneId}`);
    return voiceZone;
  }

  /**
   * Add player to voice zone
   */
  joinVoiceZone(playerId: string, zoneId: string): boolean {
    const zone = this.voiceZones.get(zoneId);
    if (!zone) return false;

    if (zone.participants.size >= zone.maxPlayers) {
      console.warn(`Voice zone ${zoneId} is full`);
      return false;
    }

    // Remove from other zones first
    this.leaveAllVoiceZones(playerId);
    
    zone.participants.add(playerId);
    this.emit('playerJoinedVoice', { playerId, zoneId, zone });
    
    return true;
  }

  /**
   * Remove player from voice zone
   */
  leaveVoiceZone(playerId: string, zoneId: string): boolean {
    const zone = this.voiceZones.get(zoneId);
    if (!zone) return false;

    const removed = zone.participants.delete(playerId);
    if (removed) {
      this.emit('playerLeftVoice', { playerId, zoneId, zone });
    }
    
    return removed;
  }

  /**
   * Remove player from all voice zones
   */
  leaveAllVoiceZones(playerId: string): void {
    for (const [zoneId, zone] of this.voiceZones) {
      if (zone.participants.has(playerId)) {
        zone.participants.delete(playerId);
        this.emit('playerLeftVoice', { playerId, zoneId, zone });
      }
    }
  }

  /**
   * Setup collaboration session for multiple users
   * Enables real-time collaborative editing and creation
   */
  setupCollaboration(
    users: Player[], 
    workspace: Entity, 
    config?: CollaborationConfig
  ): CollaborationSession {
    const sessionId = `collab_${this.nextSessionId++}`;
    
    const session: CollaborationSession = {
      id: sessionId,
      participants: new Map(users.map(user => [user.id, {
        player: user,
        role: this.determineRole(user, config),
        joinTime: Date.now(),
        isActive: true
      }])),
      workspace: workspace,
      config: {
        allowSimultaneousEdit: config?.allowSimultaneousEdit ?? true,
        lockTimeout: config?.lockTimeout ?? 30000, // 30 seconds
        maxParticipants: config?.maxParticipants ?? 8,
        requirePermissions: config?.requirePermissions ?? false
      },
      locks: new Map(),
      sharedState: new Map(),
      startTime: Date.now()
    };

    this.collaborationSessions.set(sessionId, session);
    
    // Setup shared state
    session.sharedState.set('cursor_positions', new Map());
    session.sharedState.set('active_tools', new Map());
    session.sharedState.set('recent_actions', []);

    this.emit('collaborationStarted', { session, users, workspace });
    
    // Track activity for all participants
    users.forEach(user => {
      this.trackActivity({
        type: ActivityType.COLLABORATION_START,
        playerId: user.id,
        roomId: workspace.id,
        timestamp: Date.now(),
        data: { sessionId, workspaceType: workspace.name }
      });
    });

    console.log(`🤝 Started collaboration session: ${sessionId} with ${users.length} users`);
    return session;
  }

  /**
   * Add participant to existing collaboration session
   */
  joinCollaboration(playerId: string, sessionId: string): boolean {
    const session = this.collaborationSessions.get(sessionId);
    if (!session) return false;

    if (session.participants.size >= session.config.maxParticipants) {
      console.warn(`Collaboration session ${sessionId} is full`);
      return false;
    }

    // Note: In a real implementation, you'd get the Player object from somewhere
    const participant: CollaborationParticipant = {
      player: { id: playerId } as Player, // Simplified for example
      role: 'participant',
      joinTime: Date.now(),
      isActive: true
    };

    session.participants.set(playerId, participant);
    this.emit('participantJoined', { sessionId, participant });
    
    return true;
  }

  /**
   * Request exclusive lock on workspace element
   * Prevents conflicts during collaborative editing
   */
  requestLock(
    sessionId: string, 
    playerId: string, 
    elementId: string
  ): boolean {
    const session = this.collaborationSessions.get(sessionId);
    if (!session || !session.participants.has(playerId)) {
      return false;
    }

    // Check if already locked by someone else
    const existingLock = session.locks.get(elementId);
    if (existingLock && existingLock.playerId !== playerId) {
      return false;
    }

    // Create or update lock
    session.locks.set(elementId, {
      playerId,
      timestamp: Date.now(),
      expiresAt: Date.now() + session.config.lockTimeout
    });

    this.emit('elementLocked', { sessionId, playerId, elementId });
    
    // Auto-release lock after timeout
    setTimeout(() => {
      this.releaseLock(sessionId, playerId, elementId);
    }, session.config.lockTimeout);

    return true;
  }

  /**
   * Release lock on workspace element
   */
  releaseLock(sessionId: string, playerId: string, elementId: string): boolean {
    const session = this.collaborationSessions.get(sessionId);
    if (!session) return false;

    const lock = session.locks.get(elementId);
    if (!lock || lock.playerId !== playerId) return false;

    session.locks.delete(elementId);
    this.emit('elementUnlocked', { sessionId, playerId, elementId });
    
    return true;
  }

  /**
   * Update shared state in collaboration session
   * Synchronizes data across all participants
   */
  updateSharedState(
    sessionId: string, 
    key: string, 
    value: any, 
    playerId: string
  ): boolean {
    const session = this.collaborationSessions.get(sessionId);
    if (!session || !session.participants.has(playerId)) {
      return false;
    }

    session.sharedState.set(key, value);
    this.emit('sharedStateUpdated', { sessionId, key, value, playerId });
    
    return true;
  }

  /**
   * Broadcast activity to all participants
   * Keeps everyone informed of ongoing actions
   */
  broadcastActivity(activity: ActivityData): void {
    // Store activity in player's history
    this.trackActivity(activity);
    
    // Find relevant collaboration sessions
    const relevantSessions = Array.from(this.collaborationSessions.values())
      .filter(session => 
        session.workspace.id === activity.roomId ||
        session.participants.has(activity.playerId)
      );

    // Broadcast to all participants in relevant sessions
    relevantSessions.forEach(session => {
      session.participants.forEach((participant, participantId) => {
        if (participantId !== activity.playerId && participant.isActive) {
          this.emit('activityBroadcast', {
            recipientId: participantId,
            activity,
            sessionId: session.id
          });
        }
      });
    });

    console.log(`📢 Broadcasted activity: ${activity.type} from ${activity.playerId}`);
  }

  /**
   * Get active participants in a voice zone
   */
  getVoiceZoneParticipants(zoneId: string): Set<string> {
    const zone = this.voiceZones.get(zoneId);
    return zone ? new Set(zone.participants) : new Set();
  }

  /**
   * Get collaboration sessions for a player
   */
  getPlayerCollaborations(playerId: string): CollaborationSession[] {
    return Array.from(this.collaborationSessions.values())
      .filter(session => session.participants.has(playerId));
  }

  /**
   * Get recent activities for a player
   */
  getPlayerActivities(playerId: string, limit: number = 50): ActivityData[] {
    const activities = this.playerActivities.get(playerId) || [];
    return activities.slice(-limit);
  }

  /**
   * Track player activity
   */
  private trackActivity(activity: ActivityData): void {
    if (!this.playerActivities.has(activity.playerId)) {
      this.playerActivities.set(activity.playerId, []);
    }
    
    const activities = this.playerActivities.get(activity.playerId)!;
    activities.push(activity);
    
    // Keep only last 1000 activities per player
    if (activities.length > 1000) {
      activities.splice(0, activities.length - 1000);
    }
  }

  /**
   * Determine participant role based on permissions
   */
  private determineRole(player: Player, config?: CollaborationConfig): CollaborationRole {
    if (player.isHost) return 'host';
    if (player.permissions.canEdit) return 'editor';
    return 'participant';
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
 * Configuration interfaces
 */
export interface VoiceZoneConfig {
  maxPlayers?: number;
  spatialAudio?: boolean;
}

export interface CollaborationConfig {
  allowSimultaneousEdit?: boolean;
  lockTimeout?: number;
  maxParticipants?: number;
  requirePermissions?: boolean;
}

export interface CollaborationSession {
  id: string;
  participants: Map<string, CollaborationParticipant>;
  workspace: Entity;
  config: Required<CollaborationConfig>;
  locks: Map<string, ElementLock>;
  sharedState: Map<string, any>;
  startTime: number;
}

export interface CollaborationParticipant {
  player: Player;
  role: CollaborationRole;
  joinTime: number;
  isActive: boolean;
}

export type CollaborationRole = 'host' | 'editor' | 'participant';

export interface ElementLock {
  playerId: string;
  timestamp: number;
  expiresAt: number;
}