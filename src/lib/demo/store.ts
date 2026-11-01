import "server-only";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { seedDemoDatabase } from "@/lib/demo/seed";
import type { DemoDatabase, DemoUser } from "@/lib/demo/types";

let writeQueue = Promise.resolve();
let memoryStore: DemoDatabase | null = null;

function getStorePath() {
  if (process.env.DEMO_DATA_FILE) {
    return path.resolve(process.env.DEMO_DATA_FILE);
  }
  return path.join(process.cwd(), ".data", "nextrans-demo.json");
}

async function ensureDirectory(filePath: string) {
  await mkdir(path.dirname(filePath), { recursive: true });
}

async function readStore(): Promise<DemoDatabase> {
  if (memoryStore) return memoryStore;
  const filePath = getStorePath();
  try {
    const raw = await readFile(filePath, "utf8");
    const parsed = JSON.parse(raw) as DemoDatabase;
    if (!parsed || !Array.isArray(parsed.users)) {
      throw new Error("invalid store");
    }
    memoryStore = parsed;
    return parsed;
  } catch {
    const seeded = seedDemoDatabase();
    memoryStore = seeded;
    try {
      await ensureDirectory(filePath);
      await writeFile(filePath, JSON.stringify(seeded, null, 2), "utf8");
    } catch {
      // Filesystem indisponible (serverless) : on garde les données en mémoire.
    }
    return seeded;
  }
}

async function writeStore(data: DemoDatabase) {
  memoryStore = data;
  const filePath = getStorePath();
  try {
    await ensureDirectory(filePath);
    await writeFile(filePath, JSON.stringify(data, null, 2), "utf8");
  } catch {
    // Écriture best-effort : les données restent disponibles en mémoire.
  }
}

function withLock<T>(fn: () => Promise<T>): Promise<T> {
  const result = writeQueue.then(fn, fn);
  writeQueue = result.then(
    () => undefined,
    () => undefined,
  );
  return result;
}

export async function getDatabase(): Promise<DemoDatabase> {
  return readStore();
}

export async function mutateDatabase<T>(
  mutator: (db: DemoDatabase) => T | Promise<T>,
): Promise<T> {
  return withLock(async () => {
    const db = await readStore();
    const result = await mutator(db);
    await writeStore(db);
    return result;
  });
}

export async function resetDemoDatabase(): Promise<DemoDatabase> {
  return withLock(async () => {
    const seeded = seedDemoDatabase();
    memoryStore = seeded;
    const filePath = getStorePath();
    try {
      await ensureDirectory(filePath);
      await writeFile(filePath, JSON.stringify(seeded, null, 2), "utf8");
    } catch {
      // Best-effort : la mémoire locale fait foi si le disque est en lecture seule.
    }
    return seeded;
  });
}

export async function findUserByEmail(email: string): Promise<DemoUser | null> {
  const db = await getDatabase();
  return db.users.find((u) => u.email.toLowerCase() === email.toLowerCase()) ?? null;
}

export async function findUserById(id: string): Promise<DemoUser | null> {
  const db = await getDatabase();
  return db.users.find((u) => u.id === id) ?? null;
}

export { type DemoDatabase, type DemoUser };
