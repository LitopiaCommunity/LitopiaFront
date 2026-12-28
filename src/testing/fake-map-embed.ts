import { createEmptyRuntimeState } from '@litopiacommunity/bluemap-core';
import type {
  BluemapCamera,
  BluemapEmbedFactory,
} from '@litopiacommunity/bluemap-angular';
import type {
  HiresSource,
  MapEmbed,
  MapEmbedOptions,
  MapEmbedSetMapOptions,
} from '@litopiacommunity/bluemap-embed';

type Listener = (event: never) => void;

const SKY_COLOR = { r: 0.5, g: 0.7, b: 1 };

/** The map engine without WebGL nor network: it records what it is asked for, and says what a test tells it. */
export class FakeMapEmbed {
  mapId: string;
  hiresSources: MapEmbedOptions['hiresSources'];
  isInteractive: boolean;
  isDestroyed = false;
  drive = vi.fn(() => true);
  stopDrive = vi.fn(() => this.camera);
  flyTo = vi.fn(async (camera: Partial<BluemapCamera>) => {
    this.camera = { ...this.camera, ...camera };
  });
  setMap = vi.fn(async (mapId: string, options?: MapEmbedSetMapOptions) => {
    this.mapId = mapId;
    this.hiresSources = options?.hiresSources;
  });
  setHiresSources = vi.fn(async (sources: readonly HiresSource[]) => {
    this.hiresSources = sources;
  });
  snapshot = vi.fn(async () => 'data:image/jpeg;base64,');

  readonly session = {
    getSnapshot: () => ({
      ...createEmptyRuntimeState(),
      diagnostics: [],
      map: { id: this.mapId, skyColor: SKY_COLOR },
    }),
    subscribe: () => () => undefined,
    patchConfig: vi.fn(async () => undefined),
  };

  private camera: BluemapCamera;
  private readonly listeners = new Map<string, Set<Listener>>();

  constructor(readonly options: MapEmbedOptions) {
    const { mapId, camera, hiresSources, interactive } = options;
    this.mapId = mapId;
    this.hiresSources = hiresSources;
    this.camera = camera;
    this.isInteractive = !!interactive;
  }

  on(type: string, listener: Listener) {
    const listeners = this.listeners.get(type) ?? new Set();
    this.listeners.set(type, listeners.add(listener));
    return () => listeners.delete(listener);
  }

  emit(
    type: 'ready' | 'camera' | 'tiles' | 'idle' | 'error' | 'contextlost',
    event: object,
  ) {
    this.listeners.get(type)?.forEach((listener) => listener(event as never));
  }

  getLiveCamera = () => this.camera;
  getCamera = () => this.camera;
  getTargetCamera = () => this.camera;
  syncCamera = () => this.camera;
  isDriving = () => false;
  getQualityState = () => null;
  getViewDistance = () => ({ hires: 100, lowres: 500 });
  setInteractive = (interactive: boolean) => (this.isInteractive = interactive);
  setPaused = () => undefined;
  setTerrainFollowing = async () => undefined;
  setViewDistance = async () => undefined;
  requestRedraw = () => undefined;
  destroy = async () => {
    this.isDestroyed = true;
  };
}

/** For BLUEMAP_EMBED_FACTORY, in the providers of a test. */
export function fakeEmbedFactory() {
  const embeds: FakeMapEmbed[] = [];
  const factory: BluemapEmbedFactory = async (_host, options) => {
    const embed = new FakeMapEmbed(options);
    embeds.push(embed);
    return embed as unknown as MapEmbed;
  };
  return { embeds, factory };
}
