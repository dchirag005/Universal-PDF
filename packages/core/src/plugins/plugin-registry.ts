import type { PluginDefinition } from '@universal-pdf/shared';
import type { IPluginRegistry } from '../interfaces/index.js';

export class PluginRegistry implements IPluginRegistry {
  private readonly plugins = new Map<string, PluginDefinition>();

  register(plugin: PluginDefinition): void {
    if (this.plugins.has(plugin.name)) {
      throw new Error(`Plugin "${plugin.name}" is already registered`);
    }
    this.plugins.set(plugin.name, plugin);
  }

  unregister(name: string): boolean {
    return this.plugins.delete(name);
  }

  getPlugins(): readonly PluginDefinition[] {
    return [...this.plugins.values()];
  }

  async installAll(documentId: string): Promise<void> {
    for (const plugin of this.plugins.values()) {
      await plugin.install({ documentId });
    }
  }
}

export const globalPluginRegistry = new PluginRegistry();
