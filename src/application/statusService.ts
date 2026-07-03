import type { Selection } from "../domain/selection.js";
import type { SelectionStore } from "../ports/SelectionStore.js";

export class StatusService {
  constructor(private readonly selectionStore: SelectionStore) {}

  async getSelection(): Promise<Selection> {
    return this.selectionStore.load();
  }
}
