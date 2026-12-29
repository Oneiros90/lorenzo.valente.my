import github from '$lib/config/github.json';
import type { GithubProfile, ProjectConfig } from '$lib/webgl/types';

const DATA_URL = '/data/github.json';

export const EMPTY_GITHUB_PROFILE: GithubProfile = {
  name: '',
  username: github.username,
  avatar: null,
  url: `https://github.com/${github.username}`,
  location: '',
  company: '',
  followers: null,
  joined: null,
  publicRepos: null
};

export interface GithubPayload {
  profile: GithubProfile;
  projects: ProjectConfig[];
}

/** Snapshot written by scripts/sync-live-data.mjs and served from this domain. */
export async function fetchGithubProjects(signal?: AbortSignal): Promise<GithubPayload> {
  const res = await fetch(DATA_URL, { signal });
  if (!res.ok) throw new Error(`GitHub data ${res.status}`);
  return (await res.json()) as GithubPayload;
}
