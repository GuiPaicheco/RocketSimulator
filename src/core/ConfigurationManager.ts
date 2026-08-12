import falcon9Config from '../../config/falcon9.json';
import starshipConfig from '../../config/starship.json';
import controlsConfig from '../../config/controls.json';
import physicsConfig from '../../config/physics.json';

/**
 * Configuration Manager loading external JSON configurations (No magic numbers rule).
 */
export class ConfigurationManager {
  private static instance: ConfigurationManager;
  private vehicleConfigs: Map<string, any> = new Map();
  private controlsConfig: any;
  private physicsConfig: any;

  private constructor() {
    this.vehicleConfigs.set('falcon9', falcon9Config);
    this.vehicleConfigs.set('starship', starshipConfig);
    this.controlsConfig = controlsConfig;
    this.physicsConfig = physicsConfig;
  }

  public static getInstance(): ConfigurationManager {
    if (!ConfigurationManager.instance) {
      ConfigurationManager.instance = new ConfigurationManager();
    }
    return ConfigurationManager.instance;
  }

  public getVehicleConfig(id: string): any {
    return this.vehicleConfigs.get(id) || this.vehicleConfigs.get('falcon9');
  }

  public getControlsConfig(): any {
    return this.controlsConfig;
  }

  public getPhysicsConfig(): any {
    return this.physicsConfig;
  }
}
