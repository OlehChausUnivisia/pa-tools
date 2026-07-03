import { mkdir, readFile, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import type { Selection } from "../../domain/selection.js";
import type { SelectionStore } from "../../ports/SelectionStore.js";

const stateDir = process.env.PA_TOOLS_STATE_DIR ?? path.join(os.homedir(), ".pa-tools");
const stateFile = path.join(stateDir, "state.json");

export class FileSelectionStore implements SelectionStore {
  async load(): Promise<Selection> {
    try {
      const raw = await readFile(stateFile, "utf-8");
      return JSON.parse(raw) as Selection;
    } catch {
      return {};
    }
  }

  async save(selection: Selection): Promise<void> {
    await mkdir(stateDir, { recursive: true });
    await writeFile(stateFile, JSON.stringify(selection, null, 2), "utf-8");
  }
}
