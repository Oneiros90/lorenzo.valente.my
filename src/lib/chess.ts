import chessConfig from '$lib/config/chess.json';
import type { ChessConfig } from '$lib/webgl/types';

const USER = chessConfig.username;
const DATA_URL = '/data/chess.json';

export const EMPTY_CHESS: ChessConfig = {
  name: '',
  username: USER,
  avatar: null,
  url: `https://www.chess.com/member/${USER}`,
  location: '',
  league: '',
  followers: null,
  joined: null,
  premium: false,
  timeControls: [],
  lastGameResult: null,
  lastGameOpening: '',
  lastGameUrl: null
};

export function sparkPaths(values: number[], w = 300, h = 56): { line: string; area: string } {
  if (values.length < 2) return { line: '', area: '' };
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const padY = 6;
  const innerH = h - padY * 2;
  const pts = values.map((value, i) => {
    const x = (i / (values.length - 1)) * w;
    const y = padY + (1 - (value - min) / span) * innerH;
    return [x, y] as const;
  });
  const line = pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  return { line, area: `${line} L${w},${h} L0,${h} Z` };
}

/** Snapshot written by scripts/sync-live-data.mjs and served from this domain. */
export async function fetchChessStats(signal?: AbortSignal): Promise<ChessConfig> {
  const res = await fetch(DATA_URL, { signal });
  if (!res.ok) throw new Error(`Chess.com data ${res.status}`);
  return (await res.json()) as ChessConfig;
}
