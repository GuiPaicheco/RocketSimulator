/**
 * Centralized Asset Registry for models, textures, audio, materials, fonts.
 */
export class AssetManager {
  private static instance: AssetManager;
  private assets: Map<string, any> = new Map();

  private constructor() {}

  public static getInstance(): AssetManager {
    if (!AssetManager.instance) {
      AssetManager.instance = new AssetManager();
    }
    return AssetManager.instance;
  }

  public registerAsset(id: string, asset: any): void {
    this.assets.set(id, asset);
  }

  public getAsset<T>(id: string): T | undefined {
    return this.assets.get(id) as T | undefined;
  }

  public hasAsset(id: string): boolean {
    return this.assets.has(id);
  }
}
