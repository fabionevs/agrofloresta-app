// src/services/BaitsService.ts
import { Preferences } from '@capacitor/preferences';

const STORAGE_KEY = 'baits';

export interface BaitFile {
  path: string;
  format: string;
}
export interface Relatos {
  content: string;
  format: string;
}

export interface Isca {
  id?: number;
  name: string;
  description?: string;
  species?: string;
  latitude: number;
  longitude: number;
  created_at: string;
  files?: BaitFile[];
  relatos?: Relatos[];
}

export const BaitsService = {
  async listBaits(): Promise<Isca[]> {
    const { value } = await Preferences.get({ key: STORAGE_KEY });
    return value ? JSON.parse(value) : [];
  },

  async countBaits(): Promise<number> {
    const { value } = await Preferences.get({ key: STORAGE_KEY });

    if (!value) return 0; // Nenhum dado salvo

    try {
      const baits = JSON.parse(value); // Converte de string para array
      return Array.isArray(baits) ? baits.length : 0;
    } catch (e) {
      console.error("Erro ao ler STORAGE_KEY:", e);
      return 0;
    }
  },

  async insertBait(bait: Isca): Promise<number> {
    const list = await this.listBaits();
    const newId = list.length > 0 ? Math.max(...list.map(b => b.id ?? 0)) + 1 : 1;
    bait.id = newId;
    bait.files = []; // inicializa vazia
    await Preferences.set({ key: STORAGE_KEY, value: JSON.stringify([...list, bait]) });
    return newId;
  },

  async insertMultipleFiles(baitId: number, files: BaitFile[]) {
    const list = await this.listBaits();
    const updatedList = list.map(bait => {
      if (bait.id === baitId) {
        bait.files = [...(bait.files || []), ...files];
      }
      return bait;
    });
    await Preferences.set({ key: STORAGE_KEY, value: JSON.stringify(updatedList) });
  },

  async getBaitById(id: number): Promise<Isca | undefined> {
    const list = await this.listBaits();
    return list.find(b => b.id === id);
  },

  async deleteBait(id: number): Promise<void> {
    const list = await this.listBaits();
    const filtered = list.filter(b => b.id !== id);
    await Preferences.set({ key: STORAGE_KEY, value: JSON.stringify(filtered) });
  }
};
