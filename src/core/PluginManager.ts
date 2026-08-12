import { IVehiclePlugin } from '../plugins/IVehiclePlugin';
import { World } from './ecs/World';

export class PluginManager {
  private static instance: PluginManager;
  private plugins: Map<string, IVehiclePlugin> = new Map();
  private activePluginId: string | null = null;

  private constructor() {}

  public static getInstance(): PluginManager {
    if (!PluginManager.instance) {
      PluginManager.instance = new PluginManager();
    }
    return PluginManager.instance;
  }

  public registerPlugin(plugin: IVehiclePlugin): void {
    this.plugins.set(plugin.metadata.id, plugin);
  }

  public loadVehicle(vehicleId: string, world: World): boolean {
    const plugin = this.plugins.get(vehicleId);
    if (!plugin) return false;

    if (this.activePluginId) {
      const active = this.plugins.get(this.activePluginId);
      active?.destroy(world);
    }

    plugin.initialize(world);
    this.activePluginId = vehicleId;
    return true;
  }

  public getLoadedPlugins(): IVehiclePlugin[] {
    return Array.from(this.plugins.values());
  }
}
