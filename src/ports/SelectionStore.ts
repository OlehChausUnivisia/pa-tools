import type { Selection } from "../domain/selection.js";

export interface SelectionStore {
  load(): Promise<Selection>;
  save(selection: Selection): Promise<void>;
}
