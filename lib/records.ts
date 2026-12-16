/**
 * The protected resource store (M3).
 *
 * A tiny JSON-file-backed record store standing in for "the data the agent worker is
 * allowed to read and write". The file lives only on the server; the only way in is
 * through the protected route that enforces agent authentication.
 */
import { promises as fs } from "fs";
import path from "path";

export type AgentRecord = {
  id: string;
  title: string;
  status: "pending" | "in_progress" | "done";
  updatedAt: string;
  notes: string;
};

const DATA_DIR = path.join(process.cwd(), ".data");
const DATA_FILE = path.join(DATA_DIR, "records.json");

const SEED: AgentRecord[] = [
  {
    id: "demo-record",
    title: "Quarterly ops summary",
    status: "pending",
    updatedAt: new Date(0).toISOString(),
    notes: "Protected record owned by the agency's autonomous agents.",
  },
];

async function ensureStore(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(DATA_FILE);
  } catch {
    await fs.writeFile(DATA_FILE, JSON.stringify(SEED, null, 2), "utf8");
  }
}

async function readAll(): Promise<AgentRecord[]> {
  await ensureStore();
  const raw = await fs.readFile(DATA_FILE, "utf8");
  try {
    return JSON.parse(raw) as AgentRecord[];
  } catch {
    return SEED;
  }
}

async function writeAll(records: AgentRecord[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(records, null, 2), "utf8");
}

export async function getRecord(id: string): Promise<AgentRecord | null> {
  const all = await readAll();
  return all.find((r) => r.id === id) ?? null;
}

export async function putRecord(
  id: string,
  patch: Partial<Omit<AgentRecord, "id">>,
): Promise<AgentRecord> {
  const all = await readAll();
  const idx = all.findIndex((r) => r.id === id);
  const now = new Date().toISOString();

  if (idx === -1) {
    const created: AgentRecord = {
      id,
      title: patch.title ?? id,
      status: patch.status ?? "pending",
      updatedAt: now,
      notes: patch.notes ?? "",
    };
    all.push(created);
    await writeAll(all);
    return created;
  }

  const updated: AgentRecord = {
    ...all[idx],
    ...patch,
    id: all[idx].id,
    updatedAt: now,
  };
  all[idx] = updated;
  await writeAll(all);
  return updated;
}