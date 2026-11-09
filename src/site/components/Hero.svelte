<script lang="ts">
	import { onDestroy, onMount } from "svelte";
	import type { Attachment } from "svelte/attachments";
	import type { SiteLocaleData } from "$lib/i18n";
	import type { CompanyConfig } from "$lib/webgl/types";
	import { prefersReducedMotion } from "../lib/capabilities";
	import { scrollScene } from "../lib/scroll";
	import type { Theme } from "../lib/theme";
	import Portrait from "./Portrait.svelte";
	import SectionHead from "./SectionHead.svelte";

	interface Props {
		strings: SiteLocaleData;
		name: string;
		role: string;
		description: string;
		cvUrl: string;
		born: string;
		place: string;
		workplace: string;
		theme: Theme;
		companies?: CompanyConfig[];
		githubProjectCount?: number;
	}

	let {
		strings,
		name,
		role,
		description,
		cvUrl,
		born,
		place,
		workplace,
		theme,
		companies = [],
		githubProjectCount = 0,
	}: Props = $props();

	// Dynamic Executive Metrics
	const startYear = $derived.by(() => {
		if (companies.length > 0) {
			const years = companies
				.map((c) => {
					const m = (c.period?.en || c.period?.it || "").match(/\d{4}/);
					return m ? parseInt(m[0], 10) : 2013;
				})
				.filter((y) => !isNaN(y) && y >= 2000);
			if (years.length > 0) return Math.min(...years);
		}
		return 2013;
	});

	const yearsOfExperience = $derived(
		Math.max(1, new Date().getFullYear() - startYear)
	);

	const studiosCount = $derived.by(() => {
		const count = companies.length || 5;
		return count < 10 ? `0${count}` : String(count);
	});

	const companyProjectsCount = $derived(
		companies.reduce(
			(acc, c) => acc + (c.projects ? c.projects.length : 0),
			0
		)
	);

	const totalShipped = $derived(
		companyProjectsCount + githubProjectCount
	);

	const TARGET_PLATFORMS = [
		"PC",
		"PS5",
		"Xbox",
		"VR",
		"AR",
		"Mobile",
		"Web",
	];
	const platformsCount = $derived(
		TARGET_PLATFORMS.length < 10
			? `0${TARGET_PLATFORMS.length}`
			: String(TARGET_PLATFORMS.length)
	);
	const platformsTitle = TARGET_PLATFORMS.join(" · ");

	const nameParts = $derived(name.trim().split(/\s+/).filter(Boolean));

	// Interactive Cipher on Hero Name
	const CIPHER_POOL = "0123456789ABCDEF∆∑λΩΨΞ#/_*+<>[]{}";
	let cipherStep = $state(0);
	let hoveredChar = $state<string | null>(null);
	let cipherTimer: ReturnType<typeof setInterval> | null = null;

	function triggerCipherWave() {
		if (prefersReducedMotion()) return;
		cipherStep = 1;
		if (cipherTimer) clearInterval(cipherTimer);
		cipherTimer = setInterval(() => {
			cipherStep += 1;
			if (cipherStep > 18) {
				cipherStep = 0;
				if (cipherTimer) clearInterval(cipherTimer);
				cipherTimer = null;
			}
		}, 42);
	}

	function displayChar(
		ch: string,
		wordIdx: number,
		charIdx: number,
		step: number,
		hovered: string | null,
	): string {
		const id = `${wordIdx}-${charIdx}`;
		if (hovered === id && !prefersReducedMotion()) {
			return CIPHER_POOL[
				(charIdx * 7 + Math.floor(performance.now() / 55)) %
					CIPHER_POOL.length
			];
		}
		if (step === 0) return ch;
		const threshold = wordIdx * 4 + charIdx + 3;
		if (step >= threshold) return ch;
		return CIPHER_POOL[
			(wordIdx * 13 + charIdx * 5 + step * 3) % CIPHER_POOL.length
		];
	}

	// Live Turin local clock
	let localClock = $state("");
	function updateClock() {
		try {
			localClock = new Intl.DateTimeFormat("it-IT", {
				timeZone: "Europe/Rome",
				hour: "2-digit",
				minute: "2-digit",
				second: "2-digit",
			}).format(new Date());
		} catch {
			localClock = new Date().toLocaleTimeString();
		}
	}

	onMount(() => {
		updateClock();
		const id = setInterval(updateClock, 1000);
		triggerCipherWave();
		return () => {
			clearInterval(id);
			if (cipherTimer) clearInterval(cipherTimer);
		};
	});

	// Interactive Background Vector Field Canvas
	const bgFieldAttach: Attachment<HTMLCanvasElement> = (el) => {
		const ctx = el.getContext("2d");
		if (!ctx) return;
		const context = ctx;

		let raf = 0;
		let disposed = false;
		let px = -9999;
		let py = -9999;

		function resize() {
			const dpr = Math.min(window.devicePixelRatio || 1, 2);
			const w = Math.max(1, el.clientWidth);
			const h = Math.max(1, el.clientHeight);
			if (
				el.width !== Math.round(w * dpr) ||
				el.height !== Math.round(h * dpr)
			) {
				el.width = Math.round(w * dpr);
				el.height = Math.round(h * dpr);
			}
		}

		function onMove(e: PointerEvent) {
			const r = el.getBoundingClientRect();
			px = e.clientX - r.left;
			py = e.clientY - r.top;
		}

		function draw(now: number) {
			if (disposed) return;
			resize();
			const dpr = Math.min(window.devicePixelRatio || 1, 2);
			const w = el.clientWidth;
			const h = el.clientHeight;
			context.setTransform(dpr, 0, 0, dpr, 0, 0);
			context.clearRect(0, 0, w, h);

			const cs = getComputedStyle(document.documentElement);
			const accent = cs.getPropertyValue("--accent").trim() || "#e89b3c";
			const ink = cs.getPropertyValue("--ink-4").trim() || "#70685f";

			const step = w < 640 ? 44 : 52;
			const cols = Math.ceil(w / step);
			const rows = Math.ceil(h / step);
			const t = now * 0.0007;

			for (let r = 0; r <= rows; r++) {
				for (let c = 0; c <= cols; c++) {
					const gx = c * step;
					const gy = r * step;
					const dx = gx - px;
					const dy = gy - py;
					const dist = Math.hypot(dx, dy);
					const influence = Math.max(0, 1 - dist / 260);
					const angle =
						Math.sin(c * 0.28 + t) * 0.8 +
						Math.cos(r * 0.32 - t * 0.8) * 0.8 +
						influence * Math.atan2(dy, dx);

					const len = 5 + influence * 9;
					const x2 = gx + Math.cos(angle) * len;
					const y2 = gy + Math.sin(angle) * len;

					context.beginPath();
					context.moveTo(gx, gy);
					context.lineTo(x2, y2);
					context.strokeStyle = influence > 0.15 ? accent : ink;
					context.globalAlpha =
						influence > 0.15 ? 0.15 + influence * 0.45 : 0.11;
					context.lineWidth = influence > 0.15 ? 1.3 : 0.8;
					context.stroke();
				}
			}

			if (!prefersReducedMotion()) {
				raf = requestAnimationFrame(draw);
			}
		}

		window.addEventListener("pointermove", onMove, { passive: true });
		raf = requestAnimationFrame(draw);

		return () => {
			disposed = true;
			cancelAnimationFrame(raf);
			window.removeEventListener("pointermove", onMove);
		};
	};

	onDestroy(() => {
		if (cipherTimer) clearInterval(cipherTimer);
	});
</script>

<section id="bio" class="section hero" {@attach scrollScene()}>
	<canvas class="hero-bg-field" aria-hidden="true" {@attach bgFieldAttach}
	></canvas>

	<div class="hero-frame">
		<SectionHead index={strings.bio.index} kicker={strings.bio.kicker}>
			<span class="coords-pill meta">{place} · 45°04′N 07°41′E</span>
		</SectionHead>

		<div class="opening editorial-grid">
			<div class="copy">
				<div
					class="nameplate"
					role="presentation"
					onpointerenter={triggerCipherWave}
				>
					<h1 class="name" aria-label={name}>
						{#each nameParts as part, wIdx (part)}
							<span class="name-word" aria-hidden="true">
								{#each part.split("") as ch, cIdx (`${wIdx}-${cIdx}`)}
									<span
										role="presentation"
										class={[
											"char",
											{ decrypting: cipherStep > 0 },
										]}
										onpointerenter={() =>
											(hoveredChar = `${wIdx}-${cIdx}`)}
										onpointerleave={() =>
											(hoveredChar = null)}
									>
										{displayChar(
											ch,
											wIdx,
											cIdx,
											cipherStep,
											hoveredChar,
										)}
									</span>
								{/each}
							</span>
						{/each}
					</h1>
				</div>

				<!-- Executive Metrics Strip -->
				<div class="metrics-grid">
					<div class="metric-card technical-frame">
						<strong class="metric-val">{yearsOfExperience}<span>+</span></strong>
						<span class="meta">{strings.bio.metrics.years}</span>
					</div>
					<div class="metric-card technical-frame">
						<strong class="metric-val">{studiosCount}</strong>
						<span class="meta">{strings.bio.metrics.studios}</span>
					</div>
					<div class="metric-card technical-frame">
						<strong class="metric-val">{totalShipped}<span>+</span></strong>
						<span class="meta">{strings.bio.metrics.shipped}</span>
					</div>
					<div
						class="metric-card technical-frame"
						title={platformsTitle}
					>
						<strong class="metric-val">{platformsCount}</strong>
						<span class="meta">{strings.bio.metrics.platforms}</span>
					</div>
				</div>

				<!-- Clean, Stable Editorial Biography Card -->
				<div class="lede-card technical-frame">
					<p class="bio-text">{description}</p>
				</div>

				<!-- Telemetry Rail & Primary Actions -->
				<div class="dossier-grid">
					<aside
						class="rail technical-frame"
						aria-label={strings.bio.kicker}
					>
						<div class="rail-row primary">
							<span class="rail-label">{strings.bio.role}</span>
							<span class="rail-val accent-text">{role}</span>
						</div>
						<div class="rail-row">
							<span class="rail-label">{strings.bio.place}</span>
							<span class="rail-val">{place} · {workplace}</span>
						</div>
						<div class="rail-row">
							<span class="rail-label">{strings.bio.born}</span>
							<span class="rail-val">{born} · ID 2308-LV</span>
						</div>
						<div class="rail-row">
							<span class="rail-label"
								>{strings.bio.localtime}</span
							>
							<span class="rail-val tabular"
								>{localClock || "—"} CET</span
							>
						</div>
					</aside>

					<div class="cta-cluster">
						<a
							class="btn btn-accent"
							href={cvUrl}
							target="_blank"
							rel="noopener"
						>
							<span>{strings.bio.cv}</span>
							<span aria-hidden="true">↗</span>
						</a>
						<a class="btn btn-ghost" href="/enceladus/">
							<span class="cube-icon" aria-hidden="true">◈</span>
							<span>{strings.bio.enter3d}</span>
							<span aria-hidden="true">→</span>
						</a>
					</div>
				</div>
			</div>

			<div class="portrait-layer">
				<Portrait labels={strings.bio.portraitModes} />
			</div>
		</div>
	</div>
</section>

<style>
	.hero {
		position: relative;
		padding-top: calc(var(--nav-h) + clamp(1.5rem, 2.8vw, 2.5rem));
		padding-bottom: clamp(2.75rem, 5vw, 4.5rem);
		border-top: 0;
		overflow: clip;
	}

	.hero::before,
	.hero::after {
		display: none;
	}

	.hero-bg-field {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		pointer-events: none;
		z-index: 0;
	}

	.hero-frame {
		position: relative;
		z-index: 2;
		display: flex;
		flex-direction: column;
	}

	.coords-pill {
		display: none;
	}

	@media (min-width: 640px) {
		.coords-pill {
			display: inline-flex;
			align-items: center;
			padding: 0.24rem 0.68rem;
			border: 1px solid var(--line);
			border-radius: var(--radius);
			background: var(--surface-1);
			color: var(--ink-2);
			font-size: 0.64rem;
			letter-spacing: 0.1em;
		}
	}

	.opening {
		position: relative;
		align-items: start;
		align-content: start;
		gap: var(--space-4);
	}

	.copy {
		grid-column: 1 / -1;
		display: flex;
		flex-direction: column;
		gap: var(--space-4);
		min-width: 0;
		z-index: 3;
	}

	.nameplate {
		position: relative;
		min-width: 0;
	}

	.name {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		font-size: clamp(2.5rem, 12vw, 5.8rem);
		font-weight: 600;
		letter-spacing: -0.065em;
		line-height: 0.82;
		margin: 0;
		text-transform: uppercase;
		user-select: none;
	}

	.name-word {
		display: inline-flex;
		white-space: nowrap;
	}

	.char {
		display: inline-block;
		transition:
			color 120ms var(--ease),
			transform 120ms var(--ease);
	}

	.char:hover {
		color: var(--accent);
		transform: translateY(-3px);
	}

	.char.decrypting {
		color: var(--ink-1);
	}

	/* Metrics Strip */
	.metrics-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--space-2);
	}

	.metric-card {
		padding: 0.95rem 1.15rem;
		display: flex;
		flex-direction: column;
		gap: 0.2rem;
		background: var(--surface-1);
	}

	.metric-val {
		font-size: clamp(1.5rem, 3vw, 2.2rem);
		font-weight: 600;
		letter-spacing: -0.05em;
		line-height: 1;
		color: var(--ink-1);
		font-variant-numeric: tabular-nums;
	}

	.metric-val span {
		color: var(--accent);
	}

	/* Clean Biography Card */
	.lede-card {
		padding: 1.15rem 1.35rem;
		background: var(--surface-1);
	}

	.bio-text {
		margin: 0;
		font-family: var(--font-serif);
		font-size: clamp(1rem, 1.35vw, 1.18rem);
		line-height: 1.55;
		color: var(--ink-1);
	}

	/* Dossier & Actions */
	.dossier-grid {
		display: grid;
		gap: var(--space-3);
	}

	.rail {
		display: grid;
		padding: 0.45rem 1.15rem;
		background: var(--surface-1);
	}

	.rail-row {
		display: grid;
		grid-template-columns: minmax(6.5rem, 0.36fr) 1fr;
		gap: var(--space-2);
		align-items: center;
		min-height: 2.25rem;
		border-bottom: 1px solid var(--line);
		font-family: var(--font-mono);
		font-size: 0.68rem;
		letter-spacing: 0.07em;
		text-transform: uppercase;
	}

	.rail-row:last-child {
		border-bottom: 0;
	}

	.rail-label {
		color: var(--ink-4);
		white-space: nowrap;
	}

	.rail-val {
		color: var(--ink-2);
	}

	.accent-text {
		color: var(--accent);
		font-weight: 500;
	}

	.tabular {
		font-variant-numeric: tabular-nums;
	}

	.cta-cluster {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
	}

	.cta-cluster .btn {
		flex: 1 1 12rem;
	}

	.cube-icon {
		color: var(--accent);
	}

	.portrait-layer {
		position: relative;
		z-index: 2;
		grid-column: 1 / -1;
		width: min(88vw, 25rem);
		justify-self: center;
	}

	@media (max-width: 959px) {
		.copy {
			display: contents;
		}

		.nameplate {
			order: 1;
			grid-column: 1 / -1;
		}

		.portrait-layer {
			order: 2;
			grid-column: 1 / -1;
			width: min(88vw, 25rem);
			justify-self: center;
		}

		.metrics-grid {
			order: 3;
			grid-column: 1 / -1;
		}

		.lede-card {
			order: 4;
			grid-column: 1 / -1;
		}

		.dossier-grid {
			order: 5;
			grid-column: 1 / -1;
		}
	}

	@media (min-width: 640px) {
		.metrics-grid {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
	}

	@media (min-width: 960px) {
		.opening {
			align-items: stretch;
		}

		.copy {
			grid-column: 1 / 8;
			grid-row: 1;
			justify-content: flex-start;
			padding-right: var(--space-3);
		}

		.name {
			font-size: clamp(4.6rem, 7.6vw, 8.2rem);
			line-height: 0.82;
		}

		.portrait-layer {
			grid-column: 8 / 13;
			grid-row: 1;
			width: 100%;
			height: 100%;
			justify-self: stretch;
			align-self: stretch;
		}
	}

	@media (min-width: 1360px) {
		.dossier-grid {
			grid-template-columns: 1.25fr 0.95fr;
			align-items: stretch;
		}

		.cta-cluster {
			flex-direction: column;
			justify-content: center;
		}

		.cta-cluster .btn {
			flex: 1;
		}
	}
</style>
