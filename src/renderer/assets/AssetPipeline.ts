/**
 * Professional Asset Pipeline
 * Industry-standard asset import, processing, and management system
 */

import { 
    LoadingManager,
    FileLoader,
    TextureLoader,
    AudioLoader,
    Group,
    Object3D,
    Material,
    Texture,
    Mesh,
    SkinnedMesh,
    AnimationClip,
    Skeleton,
    Bone
} from 'three';

import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js';
import { ColladaLoader } from 'three/examples/jsm/loaders/ColladaLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { KTX2Loader } from 'three/examples/jsm/loaders/KTX2Loader.js';
import { EXRLoader } from 'three/examples/jsm/loaders/EXRLoader.js';
import { HDRCubeTextureLoader } from 'three/examples/jsm/loaders/HDRCubeTextureLoader.js';

export interface AssetMetadata {
    id: string;
    name: string;
    type: AssetType;
    size: number;
    format: string;
    path: string;
    thumbnailPath?: string;
    importDate: Date;
    lastModified: Date;
    dependencies: string[];
    tags: string[];
    description: string;
    author: string;
    version: string;
    license: string;
    sourceFile?: string;
    compressionSettings?: CompressionSettings;
    lodLevels?: LODLevel[];
    animations?: AnimationInfo[];
    materials?: MaterialInfo[];
    textures?: TextureInfo[];
    statistics?: AssetStatistics;
}

export interface AssetStatistics {
    vertices: number;
    faces: number;
    triangles: number;
    materials: number;
    textures: number;
    bones: number;
    animations: number;
    fileSize: number;
    memoryUsage: number;
}

export interface CompressionSettings {
    geometry: 'none' | 'draco';
    textures: 'none' | 'ktx2' | 'webp' | 'avif';
    meshopt: boolean;
    level: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
}

export interface LODLevel {
    level: number;
    distance: number;
    vertices: number;
    faces: number;
    path: string;
}

export interface AnimationInfo {
    name: string;
    duration: number;
    fps: number;
    tracks: number;
    bones: number;
}

export interface MaterialInfo {
    name: string;
    type: string;
    maps: Record<string, string>;
    properties: Record<string, any>;
}

export interface TextureInfo {
    name: string;
    width: number;
    height: number;
    format: string;
    type: string;
    size: number;
    compressed: boolean;
    mipmaps: boolean;
}

export enum AssetType {
    Model = 'model',
    Texture = 'texture',
    Material = 'material',
    Audio = 'audio',
    Script = 'script',
    Prefab = 'prefab',
    Scene = 'scene',
    Animation = 'animation',
    Shader = 'shader',
    Font = 'font',
    Video = 'video',
    Document = 'document',
    Archive = 'archive'
}

export interface ImportOptions {
    generateThumbnail: boolean;
    generateLODs: boolean;
    optimizeMeshes: boolean;
    mergeVertices: boolean;
    computeNormals: boolean;
    computeTangents: boolean;
    flipUVs: boolean;
    scale: number;
    animation: {
        importAll: boolean;
        selectedClips: string[];
        bakeAnimations: boolean;
        optimizeKeyframes: boolean;
    };
    materials: {
        importMaterials: boolean;
        createMaterials: boolean;
        materialType: 'basic' | 'standard' | 'physical';
    };
    compression: CompressionSettings;
}

export interface ProcessingJob {
    id: string;
    assetId: string;
    type: 'import' | 'optimize' | 'compress' | 'thumbnail' | 'lod';
    status: 'pending' | 'processing' | 'completed' | 'failed';
    progress: number;
    startTime: Date;
    endTime?: Date;
    error?: string;
    options: any;
}

export class AssetPipeline {
    private loadingManager: LoadingManager;
    private assets: Map<string, AssetMetadata> = new Map();
    private loadedAssets: Map<string, any> = new Map();
    private processingJobs: Map<string, ProcessingJob> = new Map();
    
    // Specialized loaders
    private gltfLoader: GLTFLoader;
    private fbxLoader: FBXLoader;
    private objLoader: OBJLoader;
    private colladaLoader: ColladaLoader;
    private dracoLoader: DRACOLoader;
    private ktx2Loader: KTX2Loader;
    private exrLoader: EXRLoader;
    private hdrLoader: HDRCubeTextureLoader;
    private textureLoader: TextureLoader;
    private audioLoader: AudioLoader;
    
    // Asset database (would be IndexedDB in production)
    private assetDB: Map<string, AssetMetadata> = new Map();
    
    // Processing workers
    private compressionWorker?: Worker;
    private thumbnailWorker?: Worker;
    
    constructor() {
        this.initializeLoadingManager();
        this.initializeLoaders();
        this.initializeWorkers();
        
        console.log('📦 Asset Pipeline initialized');
    }
    
    private initializeLoadingManager(): void {
        this.loadingManager = new LoadingManager();
        
        this.loadingManager.onStart = (url, itemsLoaded, itemsTotal) => {
            console.log(`📥 Loading started: ${itemsLoaded}/${itemsTotal} - ${url}`);
        };
        
        this.loadingManager.onProgress = (url, itemsLoaded, itemsTotal) => {
            const progress = (itemsLoaded / itemsTotal) * 100;
            console.log(`📊 Loading progress: ${progress.toFixed(1)}% - ${url}`);
            this.updateLoadingProgress(progress);
        };
        
        this.loadingManager.onLoad = () => {
            console.log('✅ All assets loaded');
        };
        
        this.loadingManager.onError = (url) => {
            console.error(`❌ Failed to load: ${url}`);
        };
    }
    
    private initializeLoaders(): void {
        // DRACO compression
        this.dracoLoader = new DRACOLoader(this.loadingManager);
        this.dracoLoader.setDecoderPath('/libs/draco/gltf/');
        this.dracoLoader.setDecoderConfig({ type: 'js' });
        
        // KTX2 texture compression
        this.ktx2Loader = new KTX2Loader(this.loadingManager);
        this.ktx2Loader.setTranscoderPath('/libs/basis/');
        
        // GLTF with extensions
        this.gltfLoader = new GLTFLoader(this.loadingManager);
        this.gltfLoader.setDRACOLoader(this.dracoLoader);
        this.gltfLoader.setKTX2Loader(this.ktx2Loader);
        
        // Other model formats
        this.fbxLoader = new FBXLoader(this.loadingManager);
        this.objLoader = new OBJLoader(this.loadingManager);
        this.colladaLoader = new ColladaLoader(this.loadingManager);
        
        // Texture loaders
        this.exrLoader = new EXRLoader(this.loadingManager);
        this.hdrLoader = new HDRCubeTextureLoader(this.loadingManager);
        this.textureLoader = new TextureLoader(this.loadingManager);
        
        // Audio loader
        this.audioLoader = new AudioLoader(this.loadingManager);
        
        console.log('🔧 Asset loaders initialized');
    }
    
    private initializeWorkers(): void {
        // Compression worker for asset optimization
        try {
            this.compressionWorker = new Worker('/workers/compression-worker.js');
            this.compressionWorker.onmessage = this.handleCompressionWorkerMessage.bind(this);
        } catch (error) {
            console.warn('⚠️ Compression worker not available');
        }
        
        // Thumbnail generation worker
        try {
            this.thumbnailWorker = new Worker('/workers/thumbnail-worker.js');
            this.thumbnailWorker.onmessage = this.handleThumbnailWorkerMessage.bind(this);
        } catch (error) {
            console.warn('⚠️ Thumbnail worker not available');
        }
    }
    
    public async importAsset(file: File, options: Partial<ImportOptions> = {}): Promise<string> {
        const assetId = this.generateAssetId();
        
        // Create processing job
        const job: ProcessingJob = {
            id: this.generateJobId(),
            assetId,
            type: 'import',
            status: 'processing',
            progress: 0,
            startTime: new Date(),
            options
        };
        
        this.processingJobs.set(job.id, job);
        
        try {
            // Determine asset type from file extension
            const assetType = this.getAssetTypeFromFile(file);
            
            // Create metadata
            const metadata: AssetMetadata = {
                id: assetId,
                name: file.name,
                type: assetType,
                size: file.size,
                format: this.getFileFormat(file.name),
                path: '', // Will be set after processing
                importDate: new Date(),
                lastModified: new Date(file.lastModified),
                dependencies: [],
                tags: [],
                description: '',
                author: 'Unknown',
                version: '1.0.0',
                license: 'Unknown'
            };
            
            // Process the asset based on type
            const processedAsset = await this.processAssetFile(file, metadata, options);
            
            // Store in asset database
            this.assets.set(assetId, metadata);
            this.loadedAssets.set(assetId, processedAsset);
            
            // Generate thumbnail if requested
            if (options.generateThumbnail !== false) {
                await this.generateThumbnail(assetId);
            }
            
            // Complete the job
            job.status = 'completed';
            job.progress = 100;
            job.endTime = new Date();
            
            console.log(`✅ Asset imported: ${metadata.name} (${assetId})`);
            return assetId;
            
        } catch (error) {
            job.status = 'failed';
            job.error = error instanceof Error ? error.message : 'Unknown error';
            job.endTime = new Date();
            
            console.error(`❌ Asset import failed: ${error}`);
            throw error;
        }
    }
    
    private async processAssetFile(file: File, metadata: AssetMetadata, options: Partial<ImportOptions>): Promise<any> {
        const url = URL.createObjectURL(file);
        
        try {
            switch (metadata.type) {
                case AssetType.Model:
                    return await this.loadModel(url, metadata.format, options);
                case AssetType.Texture:
                    return await this.loadTexture(url, options);
                case AssetType.Audio:
                    return await this.loadAudio(url);
                default:
                    throw new Error(`Unsupported asset type: ${metadata.type}`);
            }
        } finally {
            URL.revokeObjectURL(url);
        }
    }
    
    private async loadModel(url: string, format: string, options: Partial<ImportOptions> = {}): Promise<Object3D> {
        return new Promise((resolve, reject) => {
            const onLoad = (result: any) => {
                let object: Object3D;
                
                // Extract object based on loader type
                if (result.scene) {
                    object = result.scene; // GLTF
                } else if (result.object) {
                    object = result.object; // Collada
                } else {
                    object = result; // FBX, OBJ
                }
                
                // Apply import options
                if (options.scale && options.scale !== 1) {
                    object.scale.setScalar(options.scale);
                }
                
                if (options.mergeVertices) {
                    this.mergeVertices(object);
                }
                
                if (options.computeNormals) {
                    this.computeNormals(object);
                }
                
                if (options.computeTangents) {
                    this.computeTangents(object);
                }
                
                // Process animations
                if (result.animations && result.animations.length > 0) {
                    this.processAnimations(object, result.animations, options.animation || {});
                }
                
                resolve(object);
            };
            
            const onError = (error: any) => {
                reject(new Error(`Failed to load model: ${error.message || error}`));
            };
            
            // Choose appropriate loader based on format
            switch (format.toLowerCase()) {
                case 'gltf':
                case 'glb':
                    this.gltfLoader.load(url, onLoad, undefined, onError);
                    break;
                case 'fbx':
                    this.fbxLoader.load(url, onLoad, undefined, onError);
                    break;
                case 'obj':
                    this.objLoader.load(url, onLoad, undefined, onError);
                    break;
                case 'dae':
                    this.colladaLoader.load(url, onLoad, undefined, onError);
                    break;
                default:
                    reject(new Error(`Unsupported model format: ${format}`));
            }
        });
    }
    
    private async loadTexture(url: string, options: Partial<ImportOptions> = {}): Promise<Texture> {
        return new Promise((resolve, reject) => {
            const onLoad = (texture: Texture) => {
                // Apply texture options
                if (options.flipUVs) {
                    texture.flipY = !texture.flipY;
                }
                
                resolve(texture);
            };
            
            const onError = (error: any) => {
                reject(new Error(`Failed to load texture: ${error.message || error}`));
            };
            
            this.textureLoader.load(url, onLoad, undefined, onError);
        });
    }
    
    private async loadAudio(url: string): Promise<AudioBuffer> {
        return new Promise((resolve, reject) => {
            this.audioLoader.load(
                url,
                resolve,
                undefined,
                reject
            );
        });
    }
    
    private mergeVertices(object: Object3D): void {
        object.traverse((child) => {
            if (child instanceof Mesh) {
                const geometry = child.geometry;
                if (geometry.index) {
                    // Merge vertices for indexed geometry
                    // Implementation would go here
                }
            }
        });
    }
    
    private computeNormals(object: Object3D): void {
        object.traverse((child) => {
            if (child instanceof Mesh) {
                child.geometry.computeVertexNormals();
            }
        });
    }
    
    private computeTangents(object: Object3D): void {
        object.traverse((child) => {
            if (child instanceof Mesh) {
                const geometry = child.geometry;
                if (geometry.attributes.uv) {
                    geometry.computeTangents();
                }
            }
        });
    }
    
    private processAnimations(object: Object3D, animations: AnimationClip[], options: any): void {
        // Filter animations based on options
        let processedAnimations = animations;
        
        if (!options.importAll && options.selectedClips) {
            processedAnimations = animations.filter(clip => 
                options.selectedClips.includes(clip.name)
            );
        }
        
        // Optimize keyframes if requested
        if (options.optimizeKeyframes) {
            processedAnimations.forEach(clip => {
                this.optimizeAnimationClip(clip);
            });
        }
        
        // Store animations on the object
        (object as any).animations = processedAnimations;
    }
    
    private optimizeAnimationClip(clip: AnimationClip): void {
        // Remove redundant keyframes
        // Implementation would go here
    }
    
    public async generateThumbnail(assetId: string): Promise<string> {
        const asset = this.loadedAssets.get(assetId);
        const metadata = this.assets.get(assetId);
        
        if (!asset || !metadata) {
            throw new Error(`Asset not found: ${assetId}`);
        }
        
        return new Promise((resolve, reject) => {
            if (this.thumbnailWorker) {
                // Use worker for thumbnail generation
                const jobId = this.generateJobId();
                
                this.thumbnailWorker.postMessage({
                    jobId,
                    assetId,
                    type: metadata.type,
                    asset: this.serializeAssetForWorker(asset)
                });
                
                const handleMessage = (event: MessageEvent) => {
                    if (event.data.jobId === jobId) {
                        if (event.data.success) {
                            const thumbnailPath = event.data.thumbnailPath;
                            metadata.thumbnailPath = thumbnailPath;
                            resolve(thumbnailPath);
                        } else {
                            reject(new Error(event.data.error));
                        }
                        this.thumbnailWorker!.removeEventListener('message', handleMessage);
                    }
                };
                
                this.thumbnailWorker.addEventListener('message', handleMessage);
            } else {
                // Fallback: generate thumbnail on main thread
                this.generateThumbnailMainThread(asset, metadata)
                    .then(resolve)
                    .catch(reject);
            }
        });
    }
    
    private serializeAssetForWorker(asset: any): any {
        // Serialize asset data for web worker
        // Implementation would depend on asset type
        return {};
    }
    
    private async generateThumbnailMainThread(asset: any, metadata: AssetMetadata): Promise<string> {
        // Generate thumbnail on main thread
        // Implementation would create a small render of the asset
        return `/thumbnails/${metadata.id}.jpg`;
    }
    
    private handleCompressionWorkerMessage(event: MessageEvent): void {
        // Handle compression worker results
        const { jobId, success, result, error } = event.data;
        
        // Update processing job
        // Implementation would update job status
    }
    
    private handleThumbnailWorkerMessage(event: MessageEvent): void {
        // Handle thumbnail worker results
        const { jobId, success, thumbnailPath, error } = event.data;
        
        // Update asset metadata with thumbnail path
        // Implementation would update metadata
    }
    
    private getAssetTypeFromFile(file: File): AssetType {
        const ext = this.getFileFormat(file.name).toLowerCase();
        
        const modelFormats = ['gltf', 'glb', 'fbx', 'obj', 'dae', 'blend', '3ds', 'ply'];
        const textureFormats = ['jpg', 'jpeg', 'png', 'webp', 'tga', 'exr', 'hdr', 'ktx2'];
        const audioFormats = ['mp3', 'wav', 'ogg', 'flac', 'm4a'];
        
        if (modelFormats.includes(ext)) return AssetType.Model;
        if (textureFormats.includes(ext)) return AssetType.Texture;
        if (audioFormats.includes(ext)) return AssetType.Audio;
        
        return AssetType.Document; // Default fallback
    }
    
    private getFileFormat(filename: string): string {
        const parts = filename.split('.');
        return parts.length > 1 ? parts.pop()! : '';
    }
    
    private generateAssetId(): string {
        return 'asset_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }
    
    private generateJobId(): string {
        return 'job_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }
    
    private updateLoadingProgress(progress: number): void {
        // Emit progress event for UI
        window.dispatchEvent(new CustomEvent('assetLoadingProgress', {
            detail: { progress }
        }));
    }
    
    // Public API methods
    
    public getAsset(assetId: string): any {
        return this.loadedAssets.get(assetId);
    }
    
    public getAssetMetadata(assetId: string): AssetMetadata | undefined {
        return this.assets.get(assetId);
    }
    
    public getAllAssets(): AssetMetadata[] {
        return Array.from(this.assets.values());
    }
    
    public searchAssets(query: string, type?: AssetType): AssetMetadata[] {
        const assets = Array.from(this.assets.values());
        
        return assets.filter(asset => {
            const matchesQuery = asset.name.toLowerCase().includes(query.toLowerCase()) ||
                               asset.tags.some(tag => tag.toLowerCase().includes(query.toLowerCase()));
            const matchesType = !type || asset.type === type;
            
            return matchesQuery && matchesType;
        });
    }
    
    public deleteAsset(assetId: string): boolean {
        const success = this.assets.delete(assetId) && this.loadedAssets.delete(assetId);
        
        if (success) {
            console.log(`🗑️ Asset deleted: ${assetId}`);
        }
        
        return success;
    }
    
    public getProcessingJobs(): ProcessingJob[] {
        return Array.from(this.processingJobs.values());
    }
    
    public getJobStatus(jobId: string): ProcessingJob | undefined {
        return this.processingJobs.get(jobId);
    }
    
    public dispose(): void {
        // Clean up workers
        if (this.compressionWorker) {
            this.compressionWorker.terminate();
        }
        
        if (this.thumbnailWorker) {
            this.thumbnailWorker.terminate();
        }
        
        // Clear loaded assets
        this.loadedAssets.clear();
        this.assets.clear();
        this.processingJobs.clear();
        
        console.log('🗑️ Asset pipeline disposed');
    }
}