<script lang="ts">
	import { formatMonthYear } from '$lib/format';
	import type { Locale, SiteLocaleData } from '$lib/i18n';
	import type { GithubProfile, ProjectConfig } from '$lib/webgl/types';
	import { scrollScene } from '../lib/scroll';
	import PretextField from './PretextField.svelte';
	import SectionHead from './SectionHead.svelte';

	interface Props {
		strings: SiteLocaleData;
		profile: GithubProfile;
		projects: ProjectConfig[];
		error: boolean;
		locale: Locale;
	}

	let { strings, profile, projects, error, locale }: Props = $props();

	let selectedLang = $state<string>('ALL');

	const localeTag = $derived(locale === 'it' ? 'it-IT' : 'en-US');
	const joined = $derived.by(() => {
		if (!profile.joined) return null;
		const date = new Date(profile.joined);
		return Number.isNaN(date.getTime()) ? null : formatMonthYear(date, localeTag);
	});
	const loading = $derived(!error && profile.followers == null && projects.length === 0);
	const curatedProjects = $derived(projects.slice(0, 8));

	const languages = $derived.by(() => {
		const set = new Set<string>();
		for (const p of curatedProjects) {
			if (p.lang) set.add(p.lang);
		}
		return ['ALL', ...set];
	});

	const visibleProjects = $derived(
		selectedLang === 'ALL'
			? curatedProjects
			: curatedProjects.filter((p) => p.lang === selectedLang)
	);

	function hideImg(event: Event) {
		const img = event.currentTarget;
		if (img instanceof HTMLImageElement) img.hidden = true;
	}

	function repoMark(name: string) {
		const parts = name.split(/[-_.]+/).filter((part) => /[a-zA-Z0-9]/.test(part));
		if (parts.length >= 2) {
			return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase();
		}
		const compact = name.replace(/[^a-zA-Z0-9]/g, '');
		return (compact.slice(0, 2) || 'GH').toUpperCase();
	}

	function hashName(name: string): number {
		let h = 2166136261;
		for (let i = 0; i < name.length; i++) {
			h ^= name.charCodeAt(i);
			h = Math.imul(h, 16777619);
		}
		return Math.abs(h);
	}

	function langColor(lang: string): string {
		const map: Record<string, string> = {
			TypeScript: '#3178c6',
			JavaScript: '#f1e05a',
			Svelte: '#ff3e00',
			'C#': '#178600',
			CSharp: '#178600',
			ShaderLab: '#222c37',
			GLSL: '#5686a5',
			HLSL: '#aace60',
			Rust: '#dea584',
			Python: '#3572A5',
			HTML: '#e34c26',
			CSS: '#563d7c',
			'C++': '#f34b7d'
		};
		return map[lang] ?? 'var(--accent)';
	}

	function schematicWave(seed: number): string {
		const pts: string[] = [];
		const freq = 1.5 + (seed % 4) * 0.65;
		const phase = (seed % 10) * 0.5;
		for (let i = 0; i <= 32; i++) {
			const x = (i / 32) * 320;
			const y =
				90 +
				Math.sin((i / 32) * Math.PI * freq + phase) * 26 +
				Math.cos((i / 32) * Math.PI * (freq * 1.7) - phase) * 12;
			pts.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`);
		}
		return pts.join(' ');
	}
</script>

<section id="projects" class="section projects-section" {@attach scrollScene()}>
	<SectionHead index={strings.projects.index} kicker={strings.projects.kicker}>
		{#snippet right()}
			{#if profile.url}
				<a
					class="gh-profile-pill meta"
					href={profile.url}
					target="_blank"
					rel="noopener"
					title={`GitHub: @${profile.username}`}
					aria-label={`GitHub profile: @${profile.username}`}
				>
					<span class="live-dot" aria-hidden="true"></span>
					<svg class="pill-icon" width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
						<path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/>
					</svg>
					<span class="pill-text">@{profile.username}</span>
					<span class="pill-arrow" aria-hidden="true">↗</span>
				</a>
			{/if}
		{/snippet}
	</SectionHead>

	<div class="project-console technical-frame">
		<div class="stats">
			<div class="stat-cell">
				<span class="meta">{strings.projects.followers}</span>
				<b class={['value', { skeleton: profile.followers == null && !error }]}>
					{profile.followers ?? '-'}
				</b>
			</div>
			<div class="stat-cell">
				<span class="meta">{strings.projects.repos}</span>
				<b class={['value', { skeleton: profile.publicRepos == null && !error }]}>
					{profile.publicRepos ?? '-'}
				</b>
			</div>
			<div class="stat-cell">
				<span class="meta">{strings.projects.joined}</span>
				<b class={['value', { skeleton: !joined && !error }]}>
					{joined ?? '-'}
				</b>
			</div>
		</div>

		{#if languages.length > 2}
			<div class="lang-filters" role="group" aria-label="Filter repositories by language">
				{#each languages as lang (lang)}
					<button
						type="button"
						class={['lang-pill', { active: selectedLang === lang }]}
						onclick={() => (selectedLang = lang)}
					>
						{#if lang !== 'ALL'}
							<span class="lang-dot" style:background={langColor(lang)} aria-hidden="true"></span>
						{/if}
						<span>{lang === 'ALL' ? strings.projects.allLangs : lang}</span>
					</button>
				{/each}
			</div>
		{/if}
	</div>

	<div class="sequence-head meta">
		<PretextField text={strings.projects.sequence} tag="span" orbs={false} />
		<span>{String(visibleProjects.length).padStart(2, '0')} / GH REPOS</span>
	</div>

	<ul class="project-grid" aria-label={strings.projects.sequence}>
		{#if loading}
			{#each { length: 6 }, index}
				<li class="project-item">
					<div class="repo technical-frame">
						<span class="project-number meta">0{index + 1}</span>
						<span class="thumb skeleton"></span>
						<span class="skeleton">{strings.projects.repos}</span>
					</div>
				</li>
			{/each}
		{:else}
			{#each visibleProjects as project, index (project.id)}
				{@const seed = hashName(project.name)}
				{@const lColor = langColor(project.lang)}
				<li class={['project-item', { featured: index === 0 && selectedLang === 'ALL' }]}>
					<a
						class="repo technical-frame"
						href={project.url}
						target="_blank"
						rel="noopener"
						style:--repo-color={lColor}
						aria-label={`${strings.projects.open}: ${project.name}`}
					>
						<div class="repo-top-bar meta">
							<span class="repo-idx">
								SYS-{String(index + 1).padStart(2, '0')} // {repoMark(project.name)}
							</span>
							<span class="repo-facts">
								<span class="repo-lang-badge">
									<i class="lang-dot" style:background={lColor}></i>
									{project.lang}
								</span>
								{#if project.stars > 0}
									<span class="repo-stars">★ {project.stars}</span>
								{/if}
							</span>
						</div>

						<span class="image-frame">
							<!-- Procedural CAD Blueprint Fallback so every repo has a rich visual schematic -->
							<svg
								class="blueprint-cover"
								viewBox="0 0 320 180"
								preserveAspectRatio="xMidYMid slice"
								aria-hidden="true"
							>
								<defs>
									<pattern
										id={`grid-${seed}`}
										width="20"
										height="20"
										patternUnits="userSpaceOnUse"
									>
										<path
											d="M 20 0 L 0 0 0 20"
											fill="none"
											stroke="currentColor"
											stroke-width="0.4"
											opacity="0.16"
										/>
									</pattern>
								</defs>
								<rect width="320" height="180" fill={`url(#grid-${seed})`} />
								<circle
									cx={70 + (seed % 180)}
									cy={50 + ((seed >> 3) % 80)}
									r={38 + (seed % 28)}
									fill="none"
									stroke={lColor}
									stroke-width="1"
									stroke-dasharray="4 3"
									opacity="0.45"
								/>
								<circle
									cx={70 + (seed % 180)}
									cy={50 + ((seed >> 3) % 80)}
									r={16 + (seed % 16)}
									fill="none"
									stroke="currentColor"
									stroke-width="0.75"
									opacity="0.3"
								/>
								<path
									d={schematicWave(seed)}
									fill="none"
									stroke={lColor}
									stroke-width="1.5"
									opacity="0.65"
								/>
								<line
									x1="16"
									y1="90"
									x2="304"
									y2="90"
									stroke="currentColor"
									stroke-width="0.5"
									stroke-dasharray="2 4"
									opacity="0.25"
								/>
								<text
									x="16"
									y="26"
									font-family="var(--font-mono)"
									font-size="8"
									letter-spacing="1.5"
									fill="currentColor"
									opacity="0.45"
								>
									MOD // {project.name.toUpperCase().slice(0, 22)}
								</text>
								<text
									x="16"
									y="164"
									font-family="var(--font-mono)"
									font-size="7.5"
									letter-spacing="1.2"
									fill="currentColor"
									opacity="0.4"
								>
									HEX:0x{seed.toString(16).slice(0, 6).toUpperCase()} · {project.lang.toUpperCase()}
								</text>
								<text
									x="298"
									y="156"
									text-anchor="end"
									font-family="var(--font-display)"
									font-size="44"
									font-weight="600"
									letter-spacing="-2"
									fill="currentColor"
									opacity="0.14"
								>
									{repoMark(project.name)}
								</text>
							</svg>

							{#if project.imageUrl}
								<img
									src={project.imageUrl}
									alt=""
									loading="lazy"
									decoding="async"
									referrerpolicy="no-referrer"
									onerror={hideImg}
								/>
							{/if}
						</span>

						<div class="repo-body">
							<span class="repo-head">
								<strong><PretextField text={project.name} tag="span" orbs={false} /></strong>
								<span class="open-arrow" aria-hidden="true">↗</span>
							</span>

							<span class="desc">
								<PretextField
									text={project.description || strings.projects.noDescription}
									tag="span"
									orbs={false}
								/>
							</span>

							{#if project.tags.length}
								<span class="tags">
									{#each project.tags.slice(0, 5) as tag (tag)}
										<i>{tag}</i>
									{/each}
								</span>
							{/if}
						</div>
					</a>
				</li>
			{/each}
		{/if}
	</ul>

	<div class="status-wrap" aria-live="polite" aria-atomic="true">
		{#if error}
			<p class="status">{strings.projects.error}</p>
		{:else if !loading && projects.length === 0}
			<p class="status">{strings.projects.empty}</p>
		{/if}
	</div>
</section>

<style>
	.projects-section {
		overflow: clip;
	}

	.gh-profile-pill {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		min-height: 1.85rem;
		padding: 0.28rem 0.55rem;
		border: 1px solid var(--line);
		border-radius: var(--radius);
		background: var(--surface-1);
		text-decoration: none;
		color: var(--ink-1);
		transition:
			border-color var(--motion-fast) var(--ease),
			background var(--motion-fast) var(--ease);
	}

	.gh-profile-pill:hover {
		border-color: var(--accent);
		background: var(--accent-soft);
	}

	.pill-icon {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
	}

	.pill-text,
	.pill-arrow {
		display: none;
	}

	@media (min-width: 640px) {
		.gh-profile-pill {
			gap: 0.45rem;
			padding: 0.38rem 0.75rem;
		}

		.pill-text,
		.pill-arrow {
			display: inline;
		}
	}

	.live-dot {
		width: 6px;
		height: 6px;
		border-radius: 50%;
		background: #10b981;
		box-shadow: 0 0 8px #10b981;
	}

	.project-console {
		display: grid;
		gap: var(--space-4);
		margin-bottom: var(--space-4);
		padding: var(--space-4);
		background: var(--surface-1);
	}

	.stats {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: var(--space-3);
	}

	.stat-cell {
		display: grid;
		gap: 0.2rem;
		padding-left: var(--space-3);
		border-left: 2px solid var(--accent-line);
	}

	.value {
		font-size: clamp(1.35rem, 2.8vw, 2.2rem);
		font-weight: 600;
		letter-spacing: -0.045em;
		font-variant-numeric: tabular-nums;
		color: var(--ink-1);
	}

	.lang-filters {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
		padding-top: var(--space-3);
		border-top: 1px solid var(--line);
	}

	.lang-pill {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		min-height: 2rem;
		padding: 0.25rem 0.65rem;
		border: 1px solid var(--line);
		border-radius: var(--radius);
		background: var(--paper);
		font-family: var(--font-mono);
		font-size: 0.65rem;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		color: var(--ink-3);
		transition:
			color var(--motion-fast) var(--ease),
			border-color var(--motion-fast) var(--ease),
			background var(--motion-fast) var(--ease);
	}

	.lang-pill:hover {
		color: var(--ink-1);
		border-color: var(--line-strong);
	}

	.lang-pill.active {
		color: var(--ink-1);
		border-color: var(--accent);
		background: var(--accent-soft);
	}

	.lang-dot {
		display: inline-block;
		width: 7px;
		height: 7px;
		border-radius: 50%;
	}

	.sequence-head {
		display: flex;
		justify-content: space-between;
		gap: var(--space-3);
		margin-bottom: var(--space-3);
	}

	.project-grid {
		list-style: none;
		display: grid;
		gap: var(--space-3);
	}

	.repo {
		position: relative;
		display: grid;
		grid-template-rows: auto auto 1fr;
		gap: var(--space-3);
		height: 100%;
		padding: var(--space-4);
		text-decoration: none;
		color: inherit;
		background: var(--surface-1);
		overflow: clip;
		transition:
			border-color var(--motion-fast) var(--ease),
			transform var(--motion-fast) var(--ease),
			box-shadow var(--motion-fast) var(--ease);
	}

	.repo:hover {
		border-color: color-mix(in srgb, var(--repo-color, var(--accent)) 60%, var(--line));
		transform: translateY(-2px);
		box-shadow: 0 14px 36px -18px color-mix(in srgb, var(--repo-color, var(--accent)) 35%, transparent);
	}

	.repo-top-bar {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: var(--space-2);
	}

	.repo-facts {
		display: inline-flex;
		align-items: center;
		gap: var(--space-2);
	}

	.repo-lang-badge {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		color: var(--ink-2);
	}

	.repo-stars {
		color: var(--accent);
	}

	.image-frame {
		position: relative;
		display: block;
		overflow: hidden;
		border: 1px solid var(--line);
		border-radius: var(--radius);
		aspect-ratio: 16 / 9;
		background: color-mix(in srgb, var(--surface-2) 85%, var(--paper));
	}

	.blueprint-cover {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		color: var(--ink-1);
		transition: transform var(--motion-slow) var(--ease);
	}

	.repo:hover .blueprint-cover {
		transform: scale(1.03);
	}

	.image-frame:has(img:not([hidden])) .blueprint-cover {
		opacity: 0;
	}

	.repo img,
	.thumb {
		position: relative;
		z-index: 1;
		width: 100%;
		height: 100%;
		aspect-ratio: 16 / 9;
		object-fit: cover;
		filter: saturate(0.88) contrast(1.04);
		transition:
			transform var(--motion-slow) var(--ease),
			filter var(--motion-medium) var(--ease);
	}

	.repo:hover img {
		transform: scale(1.03);
		filter: saturate(1.08) contrast(1.05);
	}

	.repo-body {
		display: grid;
		grid-template-rows: auto 1fr auto;
		gap: var(--space-2);
	}

	.repo-head {
		display: grid;
		grid-template-columns: 1fr auto;
		gap: var(--space-2);
		align-items: start;
	}

	.repo strong {
		font-weight: 600;
		font-size: clamp(1.25rem, 2vw, 1.65rem);
		letter-spacing: -0.04em;
		line-height: 1.08;
		color: var(--ink-1);
	}

	.open-arrow {
		font-family: var(--font-mono);
		font-size: 0.9rem;
		color: var(--ink-3);
		transition:
			color var(--motion-fast) var(--ease),
			transform var(--motion-fast) var(--ease);
	}

	.repo:hover .open-arrow {
		color: var(--accent);
		transform: translate(2px, -2px);
	}

	.desc {
		color: var(--ink-2);
		font-family: var(--font-serif);
		font-size: 0.95rem;
		line-height: 1.48;
	}

	.tags {
		display: flex;
		flex-wrap: wrap;
		gap: 0.35rem;
		padding-top: var(--space-2);
	}

	.tags i {
		font-style: normal;
		font-family: var(--font-mono);
		font-size: 0.6rem;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--ink-3);
		border: 1px solid var(--line);
		border-radius: var(--radius);
		padding: 0.14rem 0.42rem;
		background: var(--paper);
	}

	.status-wrap {
		min-height: 1rem;
	}

	.status {
		color: var(--ink-3);
		font-family: var(--font-serif);
		margin-top: var(--space-3);
	}

	@media (min-width: 720px) {
		.project-grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}

	@media (min-width: 1080px) {
		.project-console {
			grid-template-columns: 1fr auto;
			align-items: center;
		}

		.lang-filters {
			padding-top: 0;
			border-top: none;
			justify-content: flex-end;
		}

		.project-grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}

		.project-item.featured {
			grid-column: span 2;
		}

		.project-item.featured .repo {
			grid-template-columns: 1.25fr 1fr;
			grid-template-rows: auto 1fr;
			gap: var(--space-3) var(--space-4);
		}

		.project-item.featured .repo-top-bar {
			grid-column: 1 / -1;
		}

		.project-item.featured .image-frame {
			height: 100%;
			aspect-ratio: auto;
			min-height: 14rem;
		}
	}
</style>
