<script lang="ts">
	import type { SiteLocaleData } from '$lib/i18n';
	import { sparkPaths } from '$lib/chess';
	import type { ChessConfig, ChessTimeControl } from '$lib/webgl/types';
	import { scrollScene } from '../lib/scroll';
	import ChessMark from './ChessMark.svelte';
	import PretextField from './PretextField.svelte';
	import SectionHead from './SectionHead.svelte';

	interface Props {
		strings: SiteLocaleData;
		chess: ChessConfig;
		error: boolean;
	}

	let { strings, chess, error }: Props = $props();

	const pending = $derived(!error && chess.timeControls.length === 0);

	const resultLabel = $derived(
		chess.lastGameResult === 'win'
			? strings.chess.win
			: chess.lastGameResult === 'draw'
				? strings.chess.draw
				: chess.lastGameResult === 'loss'
					? strings.chess.loss
					: ''
	);

	const lastGame = $derived(
		[resultLabel, chess.lastGameOpening].filter(Boolean).join(' · ')
	);

	function gamesPlayed(tc: ChessTimeControl) {
		return tc.wins + tc.losses + tc.draws;
	}

	function winRate(tc: ChessTimeControl) {
		const total = gamesPlayed(tc);
		return total ? Math.round((tc.wins / total) * 100) : 0;
	}

	function wdlPercentages(tc: ChessTimeControl) {
		const total = gamesPlayed(tc) || 1;
		return {
			w: (tc.wins / total) * 100,
			d: (tc.draws / total) * 100,
			l: (tc.losses / total) * 100
		};
	}

	function titleFor(id: ChessTimeControl['id']) {
		return strings.chess[id];
	}

	function elo(value: number | null) {
		return value == null ? '—' : String(value);
	}
</script>

<section id="chess" class="section chess-section" {@attach scrollScene()}>
	<SectionHead index={strings.chess.index} kicker={strings.chess.kicker}>
		{#snippet right()}
			{#if chess.url}
				<a class="chess-profile-pill meta" href={chess.url} target="_blank" rel="noopener">
					<span class="live-dot" aria-hidden="true"></span>
					<span>@{chess.username}</span>
					<span aria-hidden="true">↗</span>
				</a>
			{/if}
		{/snippet}
	</SectionHead>

	<div class="poster technical-frame">
		<div class="poster-head meta">
			<PretextField text={strings.chess.poster} tag="span" orbs={false} />
			<span>CHESS.COM LIVE TELEMETRY // @{chess.username}</span>
		</div>

		<div class="mark-wrap" aria-hidden="true">
			<ChessMark />
		</div>

		<div class="body" aria-live="polite" aria-busy={pending}>
			{#if error}
				<p class="status">{strings.chess.error}</p>
			{:else if pending}
				<div class="ratings">
					{#each ['rapid', 'blitz', 'bullet'] as id (id)}
						<article class="rating technical-frame">
							<span class="meta">{strings.chess[id as 'rapid' | 'blitz' | 'bullet']}</span>
							<b class="elo skeleton">2400</b>
							<div class="facts meta">
								<span class="skeleton">{strings.chess.best}</span>
								<span class="skeleton">{strings.chess.games}</span>
								<span class="skeleton">{strings.chess.winRate}</span>
							</div>
						</article>
					{/each}
				</div>
			{:else}
				<div class="ratings">
					{#each chess.timeControls as tc (tc.id)}
						{@const spark = sparkPaths(tc.spark)}
						{@const wdl = wdlPercentages(tc)}
						<article class="rating technical-frame">
							<div class="rating-head">
								<span class="tc-title meta">{titleFor(tc.id)}</span>
								<span class="tc-badge meta">{tc.id.toUpperCase()}</span>
							</div>

							<div class="elo-row">
								<b class="elo">{elo(tc.rating)}</b>
								<span class="peak-badge meta">{strings.chess.best} {elo(tc.best)}</span>
							</div>

							{#if spark.line}
								<svg class="spark" viewBox="0 0 300 56" preserveAspectRatio="none" aria-hidden="true">
									<path class="spark-area" d={spark.area} />
									<path class="spark-line" d={spark.line} />
								</svg>
							{/if}

							<!-- Win / Draw / Loss segmented visual telemetry bar -->
							<div class="wdl-block">
								<div class="wdl-bar" aria-hidden="true">
									<span class="wdl-w" style:width={`${wdl.w.toFixed(1)}%`}></span>
									<span class="wdl-d" style:width={`${wdl.d.toFixed(1)}%`}></span>
									<span class="wdl-l" style:width={`${wdl.l.toFixed(1)}%`}></span>
								</div>
								<div class="wdl-legend meta">
									<span class="w-txt">{tc.wins}W</span>
									<span class="d-txt">{tc.draws}D</span>
									<span class="l-txt">{tc.losses}L</span>
								</div>
							</div>

							<div class="facts meta">
								<span>{strings.chess.games} <b>{gamesPlayed(tc)}</b></span>
								<span>{strings.chess.winRate} <b>{winRate(tc)}%</b></span>
							</div>
						</article>
					{/each}
				</div>

				<div class="record">
					<div class="last">
						<span class="meta">{strings.chess.lastGame}</span>
						{#if chess.lastGameUrl && lastGame}
							<a class="last-game-link" href={chess.lastGameUrl} target="_blank" rel="noopener">
								<span
									class={[
										'result-dot',
										{
											win: chess.lastGameResult === 'win',
											draw: chess.lastGameResult === 'draw',
											loss: chess.lastGameResult === 'loss'
										}
									]}
									aria-hidden="true"
								></span>
								<span>{lastGame}</span>
								<span aria-hidden="true">↗</span>
							</a>
						{:else}
							<span>{lastGame || strings.chess.empty}</span>
						{/if}
					</div>

					<dl class="profile-data meta">
						{#if chess.followers != null}
							<div><dt>{strings.chess.followers}</dt><dd>{chess.followers}</dd></div>
						{/if}
						{#if chess.league}
							<div><dt>{strings.chess.league}</dt><dd>{chess.league}</dd></div>
						{/if}
						{#if chess.location}
							<div><dt>{strings.chess.location}</dt><dd>{chess.location}</dd></div>
						{/if}
					</dl>
				</div>
			{/if}

			{#if chess.url}
				<a class="profile-link" href={chess.url} target="_blank" rel="noopener">
					<span>{strings.chess.profile}</span>
					<span aria-hidden="true">↗</span>
				</a>
			{/if}
		</div>
	</div>
</section>

<style>
	.chess-section {
		overflow: clip;
	}

	.chess-profile-pill {
		display: inline-flex;
		align-items: center;
		gap: 0.45rem;
		padding: 0.38rem 0.75rem;
		border: 1px solid var(--line);
		border-radius: var(--radius);
		background: var(--surface-1);
		text-decoration: none;
		color: var(--ink-1);
		transition:
			border-color var(--motion-fast) var(--ease),
			background var(--motion-fast) var(--ease);
	}

	.chess-profile-pill:hover {
		border-color: var(--accent);
		background: var(--accent-soft);
	}

	.live-dot {
		width: 6px;
		height: 6px;
		border-radius: 50%;
		background: #10b981;
		box-shadow: 0 0 8px #10b981;
	}

	.poster {
		position: relative;
		padding: var(--space-4);
		background: var(--surface-1);
		overflow: hidden;
	}

	.poster-head {
		position: relative;
		z-index: 3;
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: var(--space-2);
		padding-bottom: var(--space-3);
		border-bottom: 1px solid var(--line);
	}

	.mark-wrap {
		position: absolute;
		top: 8%;
		right: -12%;
		z-index: 0;
		width: min(75vw, 54rem);
		opacity: 0.14;
		transform: translate3d(0, var(--scene-y-reverse), 0) rotate(-4deg);
		will-change: transform;
		pointer-events: none;
	}

	.mark-wrap :global(.mark) {
		width: 100%;
		max-width: none;
	}

	.body {
		position: relative;
		z-index: 2;
		min-width: 0;
		padding-top: var(--space-4);
	}

	.ratings {
		display: grid;
		gap: var(--space-3);
		margin-bottom: var(--space-5);
	}

	.rating {
		display: grid;
		gap: var(--space-3);
		padding: var(--space-4);
		background: color-mix(in srgb, var(--paper) 90%, transparent);
		backdrop-filter: blur(8px);
		transition:
			border-color var(--motion-fast) var(--ease),
			transform var(--motion-fast) var(--ease);
	}

	.rating:hover {
		border-color: var(--accent-line);
		transform: translateY(-2px);
	}

	.rating-head {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: var(--space-2);
	}

	.tc-badge {
		padding: 0.16rem 0.45rem;
		border: 1px solid var(--line);
		border-radius: var(--radius);
		color: var(--accent);
		background: var(--accent-soft);
	}

	.elo-row {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: var(--space-2);
	}

	.elo {
		font-size: clamp(3.4rem, 8vw, 5.6rem);
		font-weight: 600;
		letter-spacing: -0.065em;
		line-height: 0.85;
		font-variant-numeric: tabular-nums;
		color: var(--ink-1);
	}

	.peak-badge {
		color: var(--ink-3);
	}

	.spark {
		width: 100%;
		height: 3.4rem;
		overflow: visible;
	}

	.spark-area {
		fill: var(--accent-soft);
		stroke: none;
	}

	.spark-line {
		fill: none;
		stroke: var(--accent);
		stroke-width: 1.6;
		vector-effect: non-scaling-stroke;
	}

	.wdl-block {
		display: grid;
		gap: 0.35rem;
	}

	.wdl-bar {
		display: flex;
		height: 5px;
		border-radius: 999px;
		overflow: hidden;
		background: var(--surface-3);
		gap: 2px;
	}

	.wdl-w {
		background: #10b981;
	}

	.wdl-d {
		background: var(--ink-4);
	}

	.wdl-l {
		background: #f43f5e;
	}

	.wdl-legend {
		display: flex;
		justify-content: space-between;
		font-size: 0.62rem;
	}

	.w-txt {
		color: #10b981;
	}

	.d-txt {
		color: var(--ink-3);
	}

	.l-txt {
		color: #f43f5e;
	}

	.facts {
		display: flex;
		justify-content: space-between;
		gap: var(--space-2);
		padding-top: var(--space-2);
		border-top: 1px solid var(--line);
	}

	.facts b {
		color: var(--ink-1);
		font-weight: 600;
	}

	.record,
	.last {
		display: grid;
		gap: var(--space-2);
	}

	.record {
		margin-bottom: var(--space-4);
		padding-top: var(--space-4);
		border-top: 1px solid var(--line);
	}

	.last-game-link {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		width: fit-content;
		font-size: 1.05rem;
		text-decoration: none;
		color: var(--ink-1);
		transition: color var(--motion-fast) var(--ease);
	}

	.last-game-link:hover {
		color: var(--accent);
	}

	.result-dot {
		width: 8px;
		height: 8px;
		border-radius: 50%;
		background: var(--ink-3);
	}

	.result-dot.win {
		background: #10b981;
		box-shadow: 0 0 8px #10b981;
	}

	.result-dot.draw {
		background: #f59e0b;
	}

	.result-dot.loss {
		background: #f43f5e;
	}

	.status {
		color: var(--ink-3);
		font-family: var(--font-serif);
		margin-bottom: var(--space-4);
	}

	.profile-data {
		display: grid;
		gap: var(--space-2);
	}

	.profile-data div {
		display: grid;
		grid-template-columns: 1fr auto;
		gap: var(--space-3);
		padding-bottom: var(--space-2);
		border-bottom: 1px solid var(--line);
	}

	.profile-data dd {
		color: var(--ink-1);
	}

	.profile-link {
		display: flex;
		justify-content: space-between;
		align-items: center;
		min-height: 3.2rem;
		padding-top: var(--space-3);
		border-top: 1px solid var(--line-strong);
		font-family: var(--font-mono);
		font-size: 0.72rem;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		text-decoration: none;
		color: var(--ink-1);
		transition: color var(--motion-fast) var(--ease);
	}

	.profile-link:hover {
		color: var(--accent);
	}

	@media (min-width: 800px) {
		.ratings {
			grid-template-columns: repeat(3, 1fr);
			gap: var(--grid-gap);
		}
	}

	@media (min-width: 900px) {
		.poster {
			padding: var(--space-5);
		}

		.record {
			grid-template-columns: 1.4fr 1fr;
			gap: var(--space-6);
		}
	}
</style>
