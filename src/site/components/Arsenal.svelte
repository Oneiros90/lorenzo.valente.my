<script lang="ts">
	import type { SiteLocaleData } from '$lib/i18n';
	import { scrollScene } from '../lib/scroll';
	import SectionHead from './SectionHead.svelte';

	interface Props {
		strings: SiteLocaleData;
	}

	let { strings }: Props = $props();

	let activeIdx = $state(0);

	const domainStudios: Record<string, { label: string; href: string }[]> = {
		gamedev: [
			{ label: 'Arkadium', href: '#work-arkadium' },
			{ label: 'Tiny Bull Studios', href: '#work-tiny-bull-studios' },
			{ label: 'AnotheReality', href: '#work-anothereality' }
		],
		xr: [
			{ label: 'AnotheReality', href: '#work-anothereality' },
			{ label: 'Illogic', href: '#work-illogic' },
			{ label: 'Tiny Bull Studios', href: '#work-tiny-bull-studios' }
		],
		graphics: [
			{ label: 'Illogic', href: '#work-illogic' },
			{ label: 'Tiny Bull Studios', href: '#work-tiny-bull-studios' },
			{ label: 'Enceladus 3D', href: '#portal' }
		],
		fullstack: [
			{ label: 'UNIMOL', href: '#work-unimol' },
			{ label: 'Arkadium', href: '#work-arkadium' },
			{ label: 'GitHub Open Source', href: '#projects' }
		]
	};

	const radarShapes = [
		'150,24 264,150 150,238 66,150',
		'150,46 276,150 150,254 44,150',
		'150,36 250,150 150,276 58,150',
		'150,52 242,150 150,248 24,150'
	];

	const activeDomain = $derived(strings.arsenal.domains[activeIdx] ?? strings.arsenal.domains[0]);
</script>

<section id="arsenal" class="section arsenal-section" {@attach scrollScene()}>
	<SectionHead index={strings.arsenal.index} kicker={strings.arsenal.kicker}>
		<span class="arsenal-badge meta"><span class="domains-count">04 DOMAINS · </span>36+ TECH</span>
	</SectionHead>

	<p class="arsenal-lead">{strings.arsenal.headline}</p>

	<div class="arsenal-layout">
		<!-- Interactive 4-Domain Grid -->
		<div class="domains-grid" role="tablist" aria-label={strings.arsenal.kicker}>
			{#each strings.arsenal.domains as dom, idx (dom.id)}
				{@const isSelected = activeIdx === idx}
				<div
					role="tab"
					tabindex="0"
					aria-selected={isSelected}
					class={['domain-card', 'technical-frame', 'interactive', { selected: isSelected }]}
					onpointerenter={() => (activeIdx = idx)}
					onclick={() => (activeIdx = idx)}
					onkeydown={(e) => {
						if (e.key === 'Enter' || e.key === ' ') {
							e.preventDefault();
							activeIdx = idx;
						}
					}}
				>
					<header class="dom-head">
						<span class="dom-code meta">{dom.code}</span>
						<span class="dom-metric meta">{dom.metric}</span>
					</header>

					<h2 class="dom-title">{dom.title}</h2>
					<p class="dom-summary">{dom.summary}</p>

					<div class="stack-pills">
						{#each dom.stack as tech (tech)}
							<span class="tech-pill">{tech}</span>
						{/each}
					</div>

					{#if domainStudios[dom.id]}
						<footer class="dom-links">
							{#each domainStudios[dom.id] as link (link.href)}
								<a class="dom-link meta" href={link.href}>
									<span>{link.label}</span>
									<span aria-hidden="true">↘</span>
								</a>
							{/each}
						</footer>
					{/if}
				</div>
			{/each}
		</div>

		<!-- Interactive Engineering Radar / Telemetry Inspector -->
		<aside class="radar-panel technical-frame" aria-hidden="true">
			<div class="radar-head meta">
				<span>SYS // TELEMETRY MATRIX</span>
				<span class="accent">{activeDomain.code}</span>
			</div>

			<div class="radar-svg-wrap">
				<svg viewBox="0 0 300 300" class="radar-svg">
					<circle cx="150" cy="150" r="120" class="ring" />
					<circle cx="150" cy="150" r="85" class="ring dashed" />
					<circle cx="150" cy="150" r="48" class="ring" />
					<line x1="150" y1="14" x2="150" y2="286" class="axis" />
					<line x1="14" y1="150" x2="286" y2="150" class="axis" />
					<line x1="54" y1="54" x2="246" y2="246" class="axis faint" />
					<line x1="246" y1="54" x2="54" y2="246" class="axis faint" />

					<polygon points={radarShapes[activeIdx] ?? radarShapes[0]} class="radar-poly" />

					<circle cx="150" cy="24" r={activeIdx === 0 ? 6 : 3.5} class={['node', { on: activeIdx === 0 }]} />
					<circle cx="276" cy="150" r={activeIdx === 1 ? 6 : 3.5} class={['node', { on: activeIdx === 1 }]} />
					<circle cx="150" cy="276" r={activeIdx === 2 ? 6 : 3.5} class={['node', { on: activeIdx === 2 }]} />
					<circle cx="24" cy="150" r={activeIdx === 3 ? 6 : 3.5} class={['node', { on: activeIdx === 3 }]} />

					<text x="150" y="14" text-anchor="middle" class="radar-label">GAME / ECS</text>
					<text x="290" y="144" text-anchor="end" class="radar-label">XR / VR</text>
					<text x="150" y="295" text-anchor="middle" class="radar-label">3D / GLSL</text>
					<text x="10" y="144" text-anchor="start" class="radar-label">WEB / AI</text>
				</svg>
			</div>

			<div class="radar-readout">
				<div class="readout-row meta">
					<span>FOCUS</span>
					<strong>{activeDomain.metric}</strong>
				</div>
				<div class="readout-row meta">
					<span>MODULES</span>
					<strong>{activeDomain.stack.length} CORE</strong>
				</div>
				<div class="readout-bars">
					{#each activeDomain.stack.slice(0, 5) as item, i (item)}
						<div class="bar-row">
							<span class="meta">{item}</span>
							<div class="bar-track">
								<div class="bar-fill" style:width={`${96 - i * 5}%`}></div>
							</div>
						</div>
					{/each}
				</div>
			</div>
		</aside>
	</div>
</section>

<style>
	.arsenal-lead {
		font-family: var(--font-serif);
		font-size: clamp(1.3rem, 2.5vw, 2.15rem);
		line-height: 1.25;
		color: var(--ink-1);
		max-width: 44ch;
		margin-bottom: var(--space-5);
		text-wrap: balance;
	}

	.arsenal-layout {
		display: grid;
		gap: var(--grid-gap);
		align-items: start;
	}

	.domains-grid {
		display: grid;
		gap: var(--grid-gap);
	}

	.domain-card {
		display: flex;
		flex-direction: column;
		gap: var(--space-3);
		padding: var(--space-4);
		cursor: pointer;
	}

	.domain-card.selected {
		border-color: var(--accent-line);
		background:
			linear-gradient(135deg, var(--accent-soft) 0%, transparent 55%),
			var(--surface-1);
	}

	.domain-card.selected::before,
	.domain-card.selected::after {
		border-color: var(--accent);
	}

	.dom-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-2);
		padding-bottom: var(--space-2);
		border-bottom: 1px solid var(--line);
	}

	.dom-code {
		color: var(--accent);
		font-weight: 600;
	}

	.dom-metric {
		padding: 0.15rem 0.45rem;
		border: 1px solid var(--line-strong);
		border-radius: var(--radius);
		background: var(--surface-2);
		color: var(--ink-2);
	}

	.dom-title {
		font-size: clamp(1.25rem, 2vw, 1.65rem);
		font-weight: 600;
		letter-spacing: -0.035em;
		line-height: 1.15;
		color: var(--ink-1);
	}

	.dom-summary {
		font-size: 0.94rem;
		line-height: 1.5;
		color: var(--ink-2);
		flex: 1;
	}

	.stack-pills {
		display: flex;
		flex-wrap: wrap;
		gap: 0.38rem;
		padding-top: var(--space-1);
	}

	.tech-pill {
		font-family: var(--font-mono);
		font-size: 0.64rem;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		padding: 0.22rem 0.52rem;
		border: 1px solid var(--line-strong);
		border-radius: var(--radius);
		background: var(--surface-2);
		color: var(--ink-1);
		transition:
			border-color var(--motion-fast) var(--ease),
			color var(--motion-fast) var(--ease);
	}

	.domain-card.selected .tech-pill {
		border-color: color-mix(in srgb, var(--accent) 36%, var(--line));
	}

	.dom-links {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-3);
		padding-top: var(--space-2);
		border-top: 1px solid var(--line);
	}

	.dom-link {
		display: inline-flex;
		align-items: center;
		gap: 0.25rem;
		text-decoration: none;
		color: var(--ink-3);
		font-size: 0.65rem;
		transition: color var(--motion-fast) var(--ease);
	}

	.dom-link:hover {
		color: var(--accent);
	}

	/* Radar Panel */
	.radar-panel {
		display: flex;
		flex-direction: column;
		padding: var(--space-4);
		gap: var(--space-3);
		background: var(--surface-1);
	}

	.radar-head {
		display: flex;
		justify-content: space-between;
		padding-bottom: var(--space-2);
		border-bottom: 1px solid var(--line);
	}

	.radar-head .accent {
		color: var(--accent);
		font-weight: 600;
	}

	.radar-svg-wrap {
		display: flex;
		justify-content: center;
		align-items: center;
		padding: var(--space-2) 0;
	}

	.radar-svg {
		width: min(100%, 16.5rem);
		height: auto;
		overflow: visible;
	}

	.ring {
		fill: none;
		stroke: var(--line-strong);
		stroke-width: 1;
	}

	.ring.dashed {
		stroke-dasharray: 3 3;
	}

	.axis {
		stroke: var(--line-strong);
		stroke-width: 1;
	}

	.axis.faint {
		stroke: var(--line);
		stroke-dasharray: 2 4;
	}

	.radar-poly {
		fill: var(--accent-soft);
		stroke: var(--accent);
		stroke-width: 1.75;
		transition: all var(--motion-medium) var(--ease);
	}

	.node {
		fill: var(--surface-1);
		stroke: var(--ink-2);
		stroke-width: 1.5;
		transition: all var(--motion-fast) var(--ease);
	}

	.node.on {
		fill: var(--accent);
		stroke: var(--paper);
	}

	.radar-label {
		fill: var(--ink-3);
		font-family: var(--font-mono);
		font-size: 8.5px;
		letter-spacing: 0.12em;
	}

	.radar-readout {
		display: grid;
		gap: var(--space-2);
		padding-top: var(--space-2);
		border-top: 1px solid var(--line);
	}

	.readout-row {
		display: flex;
		justify-content: space-between;
		font-size: 0.66rem;
	}

	.readout-row strong {
		color: var(--ink-1);
		font-weight: 500;
	}

	.readout-bars {
		display: grid;
		gap: 0.45rem;
		margin-top: var(--space-1);
	}

	.bar-row {
		display: grid;
		gap: 0.2rem;
	}

	.bar-row .meta {
		font-size: 0.62rem;
		color: var(--ink-2);
	}

	.bar-track {
		height: 3px;
		background: var(--surface-3);
		border-radius: 99px;
		overflow: hidden;
	}

	.bar-fill {
		height: 100%;
		background: var(--accent);
		transition: width var(--motion-medium) var(--ease);
	}

	@media (min-width: 720px) {
		.domains-grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}

	@media (min-width: 1080px) {
		.arsenal-layout {
			grid-template-columns: 1fr 21rem;
		}

		.radar-panel {
			position: sticky;
			top: calc(var(--nav-h) + var(--space-3));
		}
	}

	@media (max-width: 639px) {
		.domains-count {
			display: none;
		}
	}
</style>
