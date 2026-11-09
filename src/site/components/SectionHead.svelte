<script lang="ts">
	import type { Snippet } from 'svelte';
	import PretextField from './PretextField.svelte';

	interface Props {
		index: string;
		kicker: string;
		children?: Snippet;
		right?: Snippet;
	}

	let { index, kicker, children, right }: Props = $props();
</script>

<header class="section-head">
	<div class="head-left">
		<span class="index-badge">{index}</span>
		<span class="slash" aria-hidden="true">//</span>
		<PretextField class="kicker" text={kicker} tag="span" orbs={false} />
	</div>
	<div class="head-line" aria-hidden="true"></div>
	{#if right}
		<div class="head-right">
			{@render right()}
		</div>
	{:else if children}
		<div class="head-right">
			{@render children()}
		</div>
	{/if}
</header>

<style>
	.section-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-2);
		margin-bottom: var(--space-5);
		font-family: var(--font-mono);
		font-size: clamp(0.62rem, 2.2vw, 0.74rem);
		letter-spacing: 0.1em;
		text-transform: uppercase;
		color: var(--ink-3);
		max-width: 100%;
		white-space: nowrap;
		flex-wrap: nowrap;
	}

	.head-left {
		display: inline-flex;
		align-items: center;
		gap: 0.45rem;
		min-width: 0;
	}

	.index-badge {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		padding: 0.16rem 0.45rem;
		border: 1px solid var(--accent-line);
		border-radius: var(--radius);
		background: var(--accent-soft);
		color: var(--accent);
		font-weight: 600;
		letter-spacing: 0.08em;
		flex-shrink: 0;
	}

	.slash {
		color: var(--accent);
		opacity: 0.7;
		flex-shrink: 0;
	}

	.head-left :global(.pretext) {
		min-width: 0;
		display: inline-flex;
		align-items: center;
		overflow: hidden;
	}

	.head-left :global(.source) {
		color: var(--ink-1);
		font-weight: 500;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		max-width: 100%;
	}

	.head-line {
		flex: 1 1 0.5rem;
		height: 1px;
		background: linear-gradient(
			90deg,
			var(--line-strong) 0%,
			var(--line) 75%,
			transparent 100%
		);
		min-width: 0.5rem;
	}

	.head-right {
		display: inline-flex;
		align-items: center;
		gap: var(--space-2);
		white-space: nowrap;
		flex-shrink: 0;
		margin-left: auto;
	}

	@media (max-width: 639px) {
		.head-line {
			display: none;
		}
	}
</style>
