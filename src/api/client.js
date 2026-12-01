import { getArenaData } from "./arenaData";

export async function get(path, query, { signal } = {}) {
  return getArenaData(path, query, signal);
}
