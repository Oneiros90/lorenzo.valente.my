<script lang="ts">
	import type { SiteLocaleData } from '$lib/i18n';
	import { scrollScene } from '../lib/scroll';
	import SectionHead from './SectionHead.svelte';

	interface SocialItem {
		id: string;
		url: string;
		colorA?: number[];
		colorB?: number[];
	}

	interface Props {
		strings: SiteLocaleData;
		socials: SocialItem[];
	}

	let { strings, socials }: Props = $props();

	let copied = $state(false);
	let copyTimer: ReturnType<typeof setTimeout> | null = null;

	const emailSocial = $derived(socials.find((s) => s.url.startsWith('mailto:') || s.id === 'mail'));
	const emailAddress = $derived(
		emailSocial ? emailSocial.url.replace(/^mailto:/i, '') : 'lorenzo@valente.my'
	);
	const channelSocials = $derived(
		socials.filter((s) => !s.url.startsWith('mailto:') && s.id !== 'mail')
	);

	function label(id: string) {
		const labels = strings.contact as unknown as Record<string, string>;
		return labels[id] ?? id.charAt(0).toUpperCase() + id.slice(1);
	}

	function colorToHex(rgb?: number[]): string {
		if (!rgb || rgb.length < 3) return 'var(--accent)';
		const r = Math.round(Math.min(1, Math.max(0, rgb[0] * 1.25)) * 255);
		const g = Math.round(Math.min(1, Math.max(0, rgb[1] * 1.25)) * 255);
		const b = Math.round(Math.min(1, Math.max(0, rgb[2] * 1.25)) * 255);
		return `rgb(${r}, ${g}, ${b})`;
	}

	function handleHint(social: SocialItem): string {
		try {
			const u = new URL(social.url);
			const path = u.pathname.replace(/^\/+|\/+$/g, '');
			return path ? `@${path.split('/').at(-1)}` : u.hostname;
		} catch {
			return social.id;
		}
	}

	async function copyEmail() {
		try {
			await navigator.clipboard.writeText(emailAddress);
			copied = true;
			if (copyTimer) clearTimeout(copyTimer);
			copyTimer = setTimeout(() => {
				copied = false;
			}, 2600);
		} catch {
			location.href = `mailto:${emailAddress}`;
		}
	}
</script>

<section id="contact" class="section contact-section" {@attach scrollScene()}>
	<SectionHead index={strings.contact.index} kicker={strings.contact.kicker} />

	<div class="closing technical-frame">
		<div class="email-bar technical-frame">
			<div class="email-info">
				<span class="meta">{strings.contact.mail} // DIRECT</span>
				<a class="email-address" href={`mailto:${emailAddress}`}>{emailAddress}</a>
			</div>

			<div class="email-actions">
				<button type="button" class={['copy-btn', { copied }]} onclick={copyEmail}>
					<span>{copied ? strings.contact.copied : strings.contact.copyEmail}</span>
					<span aria-hidden="true">{copied ? '✓' : '⧉'}</span>
				</button>
				<a class="mailto-btn" href={`mailto:${emailAddress}`}>
					<span>{strings.contact.sendMail}</span>
					<span aria-hidden="true">↗</span>
				</a>
			</div>
		</div>

		<ul class="channels-grid">
			{#each channelSocials as social, index (social.id)}
				{@const brandHex = colorToHex(social.colorA)}
				<li>
					<a
						class="channel-card technical-frame"
						style:--social-color={brandHex}
						href={social.url}
						target="_blank"
						rel="noopener"
					>
						<div class="channel-top meta">
							<span class="index">CH-{String(index + 1).padStart(2, '0')}</span>
							<span class="brand-dot" style:background={brandHex} aria-hidden="true"></span>
						</div>
						<div class="channel-main">
							<strong>{label(social.id)}</strong>
							<span class="handle meta">{handleHint(social)}</span>
						</div>
						<span class="arrow" aria-hidden="true">↗</span>
					</a>
				</li>
			{/each}
		</ul>
	</div>
</section>

<style>
	.closing {
		display: grid;
		gap: var(--space-4);
		padding: var(--space-4);
		background: var(--surface-1);
		overflow: clip;
	}

	.email-bar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-3) var(--space-4);
		padding: 1.15rem 1.35rem;
		background: var(--paper);
		border-color: var(--accent-line);
	}

	.email-info {
		display: grid;
		gap: 0.25rem;
	}

	.email-address {
		font-family: var(--font-mono);
		font-size: clamp(1.15rem, 2.2vw, 1.6rem);
		font-weight: 600;
		letter-spacing: -0.02em;
		color: var(--accent);
		text-decoration: none;
		word-break: break-all;
	}

	.email-address:hover {
		text-decoration: underline;
	}

	.email-actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
	}

	.copy-btn,
	.mailto-btn {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		min-height: 2.55rem;
		padding: 0.45rem 0.95rem;
		border: 1px solid var(--line-strong);
		border-radius: var(--radius);
		font-family: var(--font-mono);
		font-size: 0.68rem;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		text-decoration: none;
		transition:
			border-color var(--motion-fast) var(--ease),
			background var(--motion-fast) var(--ease),
			color var(--motion-fast) var(--ease);
	}

	.copy-btn {
		background: var(--accent);
		border-color: var(--accent);
		color: #08090c;
		font-weight: 600;
	}

	.copy-btn.copied {
		background: #10b981;
		border-color: #10b981;
		color: #051b11;
	}

	.mailto-btn {
		background: var(--surface-1);
		color: var(--ink-1);
	}

	.mailto-btn:hover {
		border-color: var(--accent);
		color: var(--accent);
	}

	.channels-grid {
		list-style: none;
		display: grid;
		gap: var(--space-2);
	}

	.channel-card {
		display: grid;
		grid-template-columns: 1fr auto;
		gap: var(--space-2);
		align-items: center;
		padding: 0.95rem 1.15rem;
		background: var(--paper);
		text-decoration: none;
		color: inherit;
		transition:
			border-color var(--motion-fast) var(--ease),
			transform var(--motion-fast) var(--ease),
			box-shadow var(--motion-fast) var(--ease);
	}

	.channel-card:hover {
		border-color: color-mix(in srgb, var(--social-color) 68%, var(--line));
		transform: translateY(-2px);
		box-shadow: 0 10px 28px -14px color-mix(in srgb, var(--social-color) 45%, transparent);
	}

	.channel-top {
		grid-column: 1 / -1;
		display: flex;
		justify-content: space-between;
		align-items: center;
	}

	.brand-dot {
		width: 8px;
		height: 8px;
		border-radius: 50%;
	}

	.channel-main {
		display: grid;
		gap: 0.15rem;
	}

	.channel-main strong {
		font-size: clamp(1.15rem, 1.8vw, 1.4rem);
		font-weight: 600;
		letter-spacing: -0.03em;
		color: var(--ink-1);
	}

	.handle {
		color: var(--ink-3);
		text-transform: none;
		letter-spacing: 0.03em;
	}

	.arrow {
		font-family: var(--font-mono);
		font-size: 0.95rem;
		color: var(--ink-3);
		transition:
			color var(--motion-fast) var(--ease),
			transform var(--motion-fast) var(--ease);
	}

	.channel-card:hover .arrow {
		color: var(--social-color);
		transform: translate(2px, -2px);
	}

	@media (min-width: 640px) {
		.channels-grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}

	@media (min-width: 960px) {
		.closing {
			padding: var(--space-5);
		}

		.channels-grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}
</style>
