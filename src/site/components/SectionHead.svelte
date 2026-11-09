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
		gap: var(--space-3);
		margin-bottom: var(--space-5);
		font-family: var(--font-mono);
		font-size: 0.74rem;
		letter-spacing: 0.14em;
		text-transform: uppercase;
		color: var(--ink-3);
	}

	.head-left {
		display: inline-flex;
		align-items: center;
		gap: 0.55rem;
		white-space: nowrap;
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
		letter-spacing: 0.1em;
	}

	.slash {
		color: var(--accent);
		opacity: 0.7;
	}

	.head-left :global(.source) {
		color: var(--ink-1);
		font-weight: 500;
	}

	.head-line {
		flex: 1;
		height: 1px;
		background: linear-gradient(
			90deg,
			var(--line-strong) 0%,
			var(--line) 75%,
			transparent 100%
		);
		min-width: 1.5rem;
	}

	.head-right {
		display: inline-flex;
		align-items: center;
		gap: var(--space-2);
		white-space: nowrap;
	}
</style>
