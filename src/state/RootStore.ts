import { createContext } from 'react';
import useRequiredContext from '@/state/useRequiredContext';
import localforage from 'localforage';
import { makeAutoObservable, reaction } from 'mobx';
import { PartialDeep } from 'type-fest';
import { LoadoutId, Player } from '@/types/Player';
import { Monster } from '@/types/Monster';
import { CalcStore, CalcPreferences } from '@/state/CalcStore';
import { CalcWorker } from '@/worker/CalcWorker';
import LoadoutStore from '@/state/LoadoutStore';
import { MonsterStore } from '@/state/MonsterStore';
import { PreferencesStore } from '@/state/PreferencesStore';
import { UIStore } from '@/state/UIStore';
import {
  hasNonDefaultDefenceReductions, migrateImportableData, resolveMonsterDefinition, toPlayerPatch,
} from '@/state/serialization';

const STATE_KEY = 'dps-calc-state';

// the extra comparison charts are not shown in this app, so never ask for their data
const RESULT_PREFS: CalcPreferences = { hitDistsHideZeros: false, showTtkComparison: false, showLoadoutComparison: false };

export const MAX_EXTRA_NPCS = 5;

type StopFn = () => void;

/**
 * An additional NPC that every loadout is calculated against. It has its own monster and calculation state.
 */
export interface ExtraNpc {
  id: number;
  monster: MonsterStore;
  calc: CalcStore;
}

/**
 * The exported data version, which can be used to perform lazy migrations on load,
 * if the application changes since the data was written to storage.
 * This value should be incremented every time {@link ImportableData},
 * or any of its subproperties, are updated in a non-backwards-compatible manner,
 * or also in any manner that could affect the migrations required on load.
 */
export const IMPORT_VERSION = 13 as const;

/**
 * This is the state that can be exported and imported (through shortlinks).
 * If you change the schema here without taking precautions, you **will** break existing shortlinks.
 */
export interface ImportableData {
  // can be any number <= IMPORT_VERSION
  serializationVersion: number;

  loadouts: PartialDeep<Player>[];
  selectedLoadout: LoadoutId;

  monster: Monster;

  // additional NPCs; absent in older saved data
  extraMonsters?: Monster[];
}

/**
 * Owns every store, and import/export to shortlinks and local storage.
 * While you *can* add reactions here to avoid circular dependencies,
 * you should reconsider any implementation that requires such a case.
 */
export default class RootStore {
  readonly preferences = new PreferencesStore();

  readonly monster = new MonsterStore();

  readonly ui = new UIStore(this.monster);

  readonly loadouts = new LoadoutStore(this.monster, this.preferences);

  readonly calc = new CalcStore(this.loadouts, this.monster, RESULT_PREFS, this.ui);

  /** NPCs after the first one. */
  extras: ExtraNpc[] = [];

  /** 0 is the main NPC, 1+ are the entries of `extras`. */
  activeNpc = 0;

  #nextNpcId = 1;

  #running = false;

  #extraStops = new Map<number, StopFn>();

  constructor() {
    makeAutoObservable(this, {
      preferences: false,
      ui: false,
      monster: false,
      loadouts: false,
      calc: false,
    }, { autoBind: true });
  }

  private createExtra(saved?: Monster): ExtraNpc {
    const monster = new MonsterStore();
    if (saved) {
      monster.load(resolveMonsterDefinition(saved), saved.inputs ?? {});
    }
    const id = this.#nextNpcId;
    this.#nextNpcId += 1;
    return { id, monster, calc: new CalcStore(this.loadouts, monster, RESULT_PREFS, this.ui) };
  }

  private startExtra(extra: ExtraNpc) {
    // each NPC needs its own worker, since a worker only keeps the latest request of each kind
    const worker = new CalcWorker();
    worker.initWorker();
    const stops = [extra.monster.start(), extra.calc.start(worker)];
    this.#extraStops.set(extra.id, () => {
      stops.forEach((stop) => stop());
      worker.shutdown();
    });
  }

  private stopExtra(extra: ExtraNpc) {
    this.#extraStops.get(extra.id)?.();
    this.#extraStops.delete(extra.id);
  }

  /**
   * Start the calculations of all extra NPCs, and of any added later. Returns a function to stop them.
   */
  startExtras(): () => void {
    this.#running = true;
    this.extras.forEach((extra) => this.startExtra(extra));
    return () => {
      this.#running = false;
      this.extras.forEach((extra) => this.stopExtra(extra));
    };
  }

  addNpc() {
    if (this.extras.length >= MAX_EXTRA_NPCS) {
      return;
    }
    const extra = this.createExtra();
    this.extras.push(extra);
    this.activeNpc = this.extras.length;
    if (this.#running) {
      this.startExtra(extra);
    }
  }

  /**
   * @param index the position in `extras`
   */
  removeNpc(index: number) {
    const [removed] = this.extras.splice(index, 1);
    if (!removed) {
      return;
    }
    this.stopExtra(removed);
    if (this.activeNpc === index + 1) {
      this.activeNpc = index;
    } else if (this.activeNpc > index + 1) {
      this.activeNpc -= 1;
    }
  }

  selectNpc(position: number) {
    this.activeNpc = Math.min(Math.max(position, 0), this.extras.length);
  }

  private replaceExtras(saved: Monster[]) {
    this.extras.forEach((extra) => this.stopExtra(extra));
    this.extras = saved.slice(0, MAX_EXTRA_NPCS).map((m) => this.createExtra(m));
    this.activeNpc = 0;
    if (this.#running) {
      this.extras.forEach((extra) => this.startExtra(extra));
    }
  }

  /**
   * The shortlink and browser storage format.
   */
  get snapshot(): ImportableData {
    return {
      serializationVersion: IMPORT_VERSION,
      loadouts: this.loadouts.loadouts.map((l) => l.snapshot),
      monster: this.monster.snapshot,
      extraMonsters: this.extras.map((e) => e.monster.snapshot),
      selectedLoadout: this.loadouts.selectedUuid,
    };
  }

  /**
   * Restore the previous session from local storage, if there is one. Do this before `start`.
   * @returns whether a session was restored
   */
  async load(): Promise<boolean> {
    const state = await localforage.getItem<ImportableData>(STATE_KEY);
    if (!state) {
      return false;
    }

    this.importData(state);
    return true;
  }

  /**
   * Save the session to browser storage whenever it changes, if enabled (i.e. not in shortlink mode).
   */
  start({ persistState }: { persistState: boolean }): () => void {
    if (!persistState) {
      return () => {};
    }

    return reaction(() => this.snapshot, (data) => {
      localforage.setItem(STATE_KEY, data).catch((e) => console.error(e));
    });
  }

  /**
   * Replace the monster and all loadouts with shortlink or browser storage data. Mutates `data` while migrating it.
   */
  importData(data: ImportableData) {
    migrateImportableData(data);

    if (data.monster) {
      const definition = resolveMonsterDefinition(data.monster);
      this.monster.load(definition, data.monster.inputs ?? {});
      if (hasNonDefaultDefenceReductions(data.monster.inputs)) {
        this.ui.update({ isDefensiveReductionsExpanded: true });
      }
    }

    this.replaceExtras(data.extraMonsters ?? []);
    this.loadouts.replaceAll(data.loadouts.map(toPlayerPatch), data.selectedLoadout);
  }
}

export const RootStoreContext = createContext<RootStore | null>(null);

export const useStore = () => useRequiredContext(RootStoreContext, 'useStore');
