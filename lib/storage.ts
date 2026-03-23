import { Heatmap, Archetype } from './types';

const HEATMAPS_KEY = 'heatmaps';
const ARCHETYPES_KEY = 'archetypes';

export const StorageUtils = {
  // Heatmaps
  getHeatmaps: (): Heatmap[] => {
    if (typeof window === 'undefined') return [];
    const data = localStorage.getItem(HEATMAPS_KEY);
    return data ? JSON.parse(data) : [];
  },

  addHeatmap: (heatmap: Heatmap) => {
    const heatmaps = StorageUtils.getHeatmaps();
    heatmaps.push(heatmap);
    localStorage.setItem(HEATMAPS_KEY, JSON.stringify(heatmaps));
  },

  updateHeatmap: (id: string, heatmap: Heatmap) => {
    const heatmaps = StorageUtils.getHeatmaps();
    const index = heatmaps.findIndex((h) => h.id === id);
    if (index >= 0) {
      heatmaps[index] = heatmap;
      localStorage.setItem(HEATMAPS_KEY, JSON.stringify(heatmaps));
    }
  },

  getHeatmapById: (id: string): Heatmap | null => {
    const heatmaps = StorageUtils.getHeatmaps();
    return heatmaps.find((h) => h.id === id) || null;
  },

  deleteHeatmap: (id: string) => {
    const heatmaps = StorageUtils.getHeatmaps().filter((h) => h.id !== id);
    localStorage.setItem(HEATMAPS_KEY, JSON.stringify(heatmaps));
  },

  // Archetypes
  getArchetypes: (): Archetype[] => {
    if (typeof window === 'undefined') return [];
    const data = localStorage.getItem(ARCHETYPES_KEY);
    return data ? JSON.parse(data) : [];
  },

  addArchetype: (archetype: Archetype) => {
    const archetypes = StorageUtils.getArchetypes();
    archetypes.push(archetype);
    localStorage.setItem(ARCHETYPES_KEY, JSON.stringify(archetypes));
  },

  updateArchetype: (id: string, archetype: Archetype) => {
    const archetypes = StorageUtils.getArchetypes();
    const index = archetypes.findIndex((a) => a.id === id);
    if (index >= 0) {
      archetypes[index] = archetype;
      localStorage.setItem(ARCHETYPES_KEY, JSON.stringify(archetypes));
    }
  },

  getArchetypeById: (id: string): Archetype | null => {
    const archetypes = StorageUtils.getArchetypes();
    return archetypes.find((a) => a.id === id) || null;
  },

  deleteArchetype: (id: string) => {
    const archetypes = StorageUtils.getArchetypes().filter((a) => a.id !== id);
    localStorage.setItem(ARCHETYPES_KEY, JSON.stringify(archetypes));
  },

  getArchetypesByHeatmapId: (heatmapId: string): Archetype[] => {
    return StorageUtils.getArchetypes().filter((a) => a.heatmapId === heatmapId);
  },
};
