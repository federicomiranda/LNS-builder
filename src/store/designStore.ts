import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  Badge,
  Collar,
  ColorTarget,
  Contact,
  DesignState,
  Fabric,
  JerseyNumber,
  Pattern,
  PatternType,
  PlayerName,
  Side,
  Sizes,
  Sleeve,
  Sponsor,
  ZoneId,
} from '../types/design';
import { patternMeta } from '../jersey/patterns';

/** Lienzo blanco: el usuario pinta una base blanca con libertad total. */
const WHITE_ZONES: Record<ZoneId, string> = {
  'zone-body': '#ffffff',
  'zone-sleeve-left': '#ffffff',
  'zone-sleeve-right': '#ffffff',
  'zone-collar': '#ffffff',
  'zone-cuff-left': '#ffffff',
  'zone-cuff-right': '#ffffff',
  'zone-side-left': '#ffffff',
  'zone-side-right': '#ffffff',
};

const initialDesign: DesignState = {
  productLine: '',
  cut: { collar: 'crew', sleeve: 'short' },
  fabric: 'dry-fit-poliester',
  colors: { ...WHITE_ZONES },
  pattern: null,
  number: undefined,
  playerName: undefined,
  badges: [],
  sponsors: [],
  sizes: { mode: 'quick', counts: {} },
  contact: { name: '', phone: '', email: '', team: '', notes: '' },
  designId: undefined,
};

export interface DesignStore extends DesignState {
  step: number;
  previewSide: Side;
  colorTarget: ColorTarget;
  /** decoración seleccionada en el paso 4: 'number' | 'name' | 'badge-N' | 'sponsor-N' */
  selectedDeco: string | null;

  setStep: (step: number) => void;
  setSelectedDeco: (id: string | null) => void;
  setPreviewSide: (side: Side) => void;
  setProductLine: (line: string) => void;
  setCollar: (collar: Collar) => void;
  setSleeve: (sleeve: Sleeve) => void;
  setFabric: (fabric: Fabric) => void;
  setColorTarget: (target: ColorTarget) => void;
  /** pinta el target seleccionado (zona o slot del patrón) */
  applyColor: (hex: string) => void;
  setPatternType: (type: PatternType | 'solid') => void;
  setNumber: (number: JerseyNumber | undefined) => void;
  updateNumber: (patch: Partial<JerseyNumber>) => void;
  setPlayerName: (name: PlayerName | undefined) => void;
  updatePlayerName: (patch: Partial<PlayerName>) => void;
  addBadge: (badge: Badge) => void;
  updateBadge: (index: number, patch: Partial<Badge>) => void;
  removeBadge: (index: number) => void;
  addSponsor: (sponsor: Sponsor) => void;
  updateSponsor: (index: number, patch: Partial<Sponsor>) => void;
  removeSponsor: (index: number) => void;
  setSizes: (sizes: Sizes) => void;
  /** suma/resta atómica en modo rápido (evita estados stale con taps veloces) */
  bumpQuickCount: (size: string, delta: number) => void;
  setContact: (contact: Contact) => void;
  ensureDesignId: () => string;
  resetDesign: () => void;
}

function randomId(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let id = '';
  for (let i = 0; i < 6; i++) id += chars[Math.floor(Math.random() * chars.length)];
  return `LNS-${id}`;
}

export const useDesignStore = create<DesignStore>()(
  persist(
    (set, get) => ({
      ...initialDesign,
      step: 1,
      previewSide: 'front',
      colorTarget: { kind: 'zone', zone: 'zone-body' },
      selectedDeco: null,

      setStep: (step) => set({ step }),
      setSelectedDeco: (selectedDeco) => set({ selectedDeco }),
      setPreviewSide: (previewSide) => set({ previewSide }),
      setProductLine: (productLine) => set({ productLine }),
      setCollar: (collar) => set((s) => ({ cut: { ...s.cut, collar } })),
      setSleeve: (sleeve) => set((s) => ({ cut: { ...s.cut, sleeve } })),
      setFabric: (fabric) => set({ fabric }),
      setColorTarget: (colorTarget) => set({ colorTarget }),

      applyColor: (hex) => {
        const { colorTarget } = get();
        if (colorTarget.kind === 'zone') {
          set((s) => ({ colors: { ...s.colors, [colorTarget.zone]: hex } }));
        } else {
          set((s) => {
            if (!s.pattern) return s;
            const colors = [...s.pattern.colors];
            colors[colorTarget.index] = hex;
            return { pattern: { ...s.pattern, colors } };
          });
        }
      },

      setPatternType: (type) => {
        if (type === 'solid') {
          set({ pattern: null, colorTarget: { kind: 'zone', zone: 'zone-body' } });
          return;
        }
        set((s) => {
          const base = s.pattern?.colors[0] ?? s.colors['zone-body'];
          const accent = s.pattern?.colors[1] ?? '#0e0e13';
          const meta = patternMeta(type);
          const pattern: Pattern = {
            type,
            colors: meta.slots === 1 ? [base] : [base, accent],
          };
          return { pattern, colorTarget: { kind: 'pattern', index: 0 } };
        });
      },

      setNumber: (number) => set({ number }),
      updateNumber: (patch) =>
        set((s) => ({
          number: s.number ? { ...s.number, ...patch } : undefined,
        })),
      setPlayerName: (playerName) => set({ playerName }),
      updatePlayerName: (patch) =>
        set((s) => ({
          playerName: s.playerName ? { ...s.playerName, ...patch } : undefined,
        })),

      addBadge: (badge) => set((s) => ({ badges: [...s.badges, badge] })),
      updateBadge: (index, patch) =>
        set((s) => ({
          badges: s.badges.map((b, i) => (i === index ? { ...b, ...patch } : b)),
        })),
      removeBadge: (index) => set((s) => ({ badges: s.badges.filter((_, i) => i !== index) })),

      addSponsor: (sponsor) => set((s) => ({ sponsors: [...s.sponsors, sponsor] })),
      updateSponsor: (index, patch) =>
        set((s) => ({
          sponsors: s.sponsors.map((sp, i) => (i === index ? { ...sp, ...patch } : sp)),
        })),
      removeSponsor: (index) => set((s) => ({ sponsors: s.sponsors.filter((_, i) => i !== index) })),

      setSizes: (sizes) => set({ sizes }),
      bumpQuickCount: (size, delta) =>
        set((s) => {
          const counts = s.sizes.mode === 'quick' ? { ...s.sizes.counts } : {};
          const next = Math.max(0, (counts[size] ?? 0) + delta);
          if (next === 0) delete counts[size];
          else counts[size] = next;
          return { sizes: { mode: 'quick', counts } };
        }),
      setContact: (contact) => set({ contact }),

      ensureDesignId: () => {
        const existing = get().designId;
        if (existing) return existing;
        const designId = randomId();
        set({ designId });
        return designId;
      },

      resetDesign: () =>
        set({
          ...initialDesign,
          colors: { ...WHITE_ZONES },
          contact: { ...initialDesign.contact },
          step: 1,
          previewSide: 'front',
          colorTarget: { kind: 'zone', zone: 'zone-body' },
          selectedDeco: null,
        }),
    }),
    {
      name: 'lns-design-v1',
      version: 1,
    },
  ),
);

/** DesignState plano (serializable) a partir del store. */
export function designStateOf(s: DesignStore): DesignState {
  return {
    productLine: s.productLine,
    cut: s.cut,
    fabric: s.fabric,
    colors: s.colors,
    pattern: s.pattern,
    number: s.number,
    playerName: s.playerName,
    badges: s.badges,
    sponsors: s.sponsors,
    sizes: s.sizes,
    contact: s.contact,
    designId: s.designId,
  };
}

export function totalUnits(sizes: Sizes): number {
  if (sizes.mode === 'quick') {
    return Object.values(sizes.counts).reduce((a, b) => a + b, 0);
  }
  return sizes.players.length;
}
