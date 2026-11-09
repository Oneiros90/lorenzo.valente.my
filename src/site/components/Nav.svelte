<script lang="ts">
	import type { Attachment } from 'svelte/attachments';
	import type { Locale, SiteLocaleData } from '$lib/i18n';
	import { navigationProgress } from '../lib/scroll';
	import { ACCENT_PRESETS, type Accent, type Theme } from '../lib/theme';

	interface Props {
		strings: SiteLocaleData;
		locale: Locale;
		theme: Theme;
		accent: Accent;
		name: string;
		onlocale: (locale: Locale) => void;
		ontheme: (theme: Theme) => void;
		onaccent: (accent: Accent) => void;
		oncmd: () => void;
	}

	let {
		strings,
		locale,
		theme,
		accent,
		name,
		onlocale,
		ontheme,
		onaccent,
		oncmd
	}: Props = $props();

	let open = $state(false);
	let active = $state('bio');
	const chapterIds = ['bio', 'arsenal', 'work', 'projects', 'portal', 'chess', 'contact'];

	const links = $derived([
		{ id: 'bio', index: '00', href: '#bio', label: strings.nav.bio },
		{ id: 'arsenal', index: '01', href: '#arsenal', label: strings.nav.arsenal },
		{ id: 'work', index: '02', href: '#work', label: strings.nav.work },
		{ id: 'projects', index: '03', href: '#projects', label: strings.nav.projects },
		{ id: 'portal', index: '04', href: '#portal', label: '3D' },
		{ id: 'chess', index: '05', href: '#chess', label: strings.nav.chess },
		{ id: 'contact', index: '06', href: '#contact', label: strings.nav.contact }
	]);

	const themeLabel = $derived(theme === 'dark' ? strings.nav.themeLight : strings.nav.themeDark);

	function cycleAccent() {
		const idx = ACCENT_PRESETS.findIndex((p) => p.id === accent);
		const next = ACCENT_PRESETS[(idx + 1) % ACCENT_PRESETS.length];
		if (next) onaccent(next.id);
	}

	function close(restoreFocus = false) {
		open = false;
		if (restoreFocus) {
			requestAnimationFrame(() =>
				document.querySelector<HTMLButtonElement>('[aria-controls="nav-panel"]')?.focus()
			);
		}
	}

	function toggle() {
		open = !open;
	}

	function onkeydown(event: KeyboardEvent) {
		if (!open) return;
		if (event.key === 'Escape') {
			close(true);
			return;
		}
		const panel = document.getElementById('nav-panel');
		if (event.key !== 'Tab' || !panel) return;
		const focusable = [...panel.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')];
		const first = focusable.at(0);
		const last = focusable.at(-1);
		if (event.shiftKey && document.activeElement === first) {
			event.preventDefault();
			last?.focus();
		} else if (!event.shiftKey && document.activeElement === last) {
			event.preventDefault();
			first?.focus();
		}
	}

	function setActive(id: string) {
		active = id;
	}

	function mobileMenu(isOpen: boolean): Attachment<HTMLElement> {
		return (element) => {
			if (!isOpen) return;
			const prev = document.body.style.overflow;
			const main = document.querySelector<HTMLElement>('.site > main');
			const footer = document.querySelector<HTMLElement>('.site > footer');
			document.body.style.overflow = 'hidden';
			if (main) main.inert = true;
			if (footer) footer.inert = true;
			const raf = requestAnimationFrame(() => element.querySelector<HTMLElement>('a[href]')?.focus());
			return () => {
				cancelAnimationFrame(raf);
				document.body.style.overflow = prev;
				if (main) main.inert = false;
				if (footer) footer.inert = false;
			};
		};
	}
</script>

<svelte:window {onkeydown} />

<nav
	class="nav"
	aria-label={strings.nav.index}
	{@attach navigationProgress(chapterIds, setActive)}
>
	<div class="reading-progress" aria-hidden="true"><span></span></div>

	<a class="brand" href="#bio">
		<span class="brand-dot" aria-hidden="true"></span>
		<span>{name}</span>
	</a>

	<div class="links">
		{#each links as link (link.href)}
			<a href={link.href} aria-current={active === link.id ? 'location' : undefined}>
				<span class="link-idx">{link.index}</span>
				<span>{link.label}</span>
			</a>
		{/each}
	</div>

	<div class="tools">
		<button
			type="button"
			class="cmd-btn"
			onclick={oncmd}
			title="Command Palette (⌘K / Ctrl+K)"
		>
			<span>{strings.nav.cmd}</span>
		</button>

		<div class="accent-dots" role="group" aria-label={strings.nav.accent}>
			{#each ACCENT_PRESETS as preset (preset.id)}
				<button
					type="button"
					class={['accent-dot', { active: accent === preset.id }]}
					style:--dot-color={preset.hex}
					aria-label={preset.label}
					aria-pressed={accent === preset.id}
					title={preset.label}
					onclick={() => onaccent(preset.id)}
				></button>
			{/each}
		</div>

		<button
			type="button"
			class="accent-cycle-mobile"
			onclick={cycleAccent}
			aria-label={strings.nav.accent}
			title={strings.nav.accent}
		>
			<span class="active-accent-dot"></span>
		</button>

		<button
			type="button"
			class="lang-btn"
			onclick={() => onlocale(locale === 'it' ? 'en' : 'it')}
			aria-label={locale === 'it' ? 'Passa all’inglese' : 'Switch to Italian'}
			title={locale === 'it' ? 'Switch to English' : 'Passa all’italiano'}
		>
			<span>{locale.toUpperCase()}</span>
		</button>

		<button
			class="theme-btn"
			type="button"
			onclick={() => ontheme(theme === 'dark' ? 'light' : 'dark')}
			aria-label={themeLabel}
			title={themeLabel}
		>
			<span class="theme-icon" aria-hidden="true">{theme === 'dark' ? '☀' : '☾'}</span>
			<span>{themeLabel}</span>
		</button>

		<a class="enceladus-pill" href="/enceladus/">
			<span>3D</span>
			<span aria-hidden="true">↗</span>
		</a>

		<button
			class="burger"
			type="button"
			aria-expanded={open}
			aria-controls="nav-panel"
			aria-label={open ? strings.nav.close : strings.nav.menu}
			onclick={toggle}
		>
			<span class={['bars', { open }]} aria-hidden="true"></span>
		</button>
	</div>
</nav>

<!-- Fullscreen Mobile Menu Drawer -->
<div
	id="nav-panel"
	class="panel"
	role="dialog"
	aria-modal="true"
	aria-label={strings.nav.index}
	hidden={!open}
	{@attach mobileMenu(open)}
>
	<div class="panel-links">
		{#each links as link (link.href)}
			<a
				href={link.href}
				aria-current={active === link.id ? 'location' : undefined}
				onclick={() => close()}
			>
				<span>{link.label}</span>
				<small>{link.index}</small>
			</a>
		{/each}
	</div>

	<div class="panel-footer">
		<div class="panel-accents">
			<span class="meta">{strings.nav.accent}</span>
			<div class="panel-accent-row">
				{#each ACCENT_PRESETS as preset (preset.id)}
					<button
						type="button"
						class={['panel-accent-btn', { active: accent === preset.id }]}
						style:--dot-color={preset.hex}
						onclick={() => onaccent(preset.id)}
					>
						<span class="dot"></span>
						<span>{preset.id}</span>
					</button>
				{/each}
			</div>
		</div>

		<a class="panel-3d-cta" href="/enceladus/" onclick={() => close()}>
			<span>{strings.nav.enceladus}</span>
			<span aria-hidden="true">↗</span>
		</a>
	</div>
</div>

<!-- Ergonomic One-Handed Mobile Floating Dock -->
<div class="mobile-dock" aria-label="Quick chapter dock">
	{#each links.slice(0, 5) as link (link.href)}
		<a
			class={['dock-item', { current: active === link.id }]}
			href={link.href}
		>
			<span class="dock-idx">{link.index}</span>
			<span class="dock-lbl">{link.label}</span>
		</a>
	{/each}
	<button type="button" class="dock-item dock-cmd" onclick={oncmd} aria-label="Command Palette">
		<span class="dock-idx">SYS</span>
		<span class="dock-lbl">⌘K</span>
	</button>
</div>

<style>
	.nav {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		z-index: 40;
		display: grid;
		grid-template-columns: auto 1fr auto;
		align-items: center;
		height: var(--nav-h);
		padding: 0 var(--gutter);
		border-bottom: 1px solid var(--line);
		background: color-mix(in srgb, var(--paper) 88%, transparent);
		backdrop-filter: blur(14px);
		--page-progress: 0;
	}

	.reading-progress {
		position: absolute;
		right: 0;
		bottom: -1px;
		left: 0;
		height: 2px;
		overflow: hidden;
	}

	.reading-progress span {
		display: block;
		width: 100%;
		height: 100%;
		background: linear-gradient(90deg, var(--accent), var(--accent-2));
		transform: scaleX(var(--page-progress));
		transform-origin: left;
		will-change: transform;
	}

	.brand {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		font-weight: 600;
		font-size: 0.92rem;
		letter-spacing: -0.02em;
		text-decoration: none;
		white-space: nowrap;
		color: var(--ink-1);
	}

	.brand-dot {
		width: 8px;
		height: 8px;
		border-radius: 50%;
		background: var(--accent);
		box-shadow: 0 0 10px var(--accent);
	}

	.links {
		display: none;
		justify-content: center;
		gap: var(--space-3);
		font-family: var(--font-mono);
		font-size: 0.68rem;
		letter-spacing: 0.1em;
		text-transform: uppercase;
	}

	.links a {
		display: inline-flex;
		align-items: center;
		gap: 0.3rem;
		min-height: 40px;
		padding: 0 0.35rem;
		text-decoration: none;
		color: var(--ink-3);
		transition: color var(--motion-fast) var(--ease);
	}

	.link-idx {
		font-size: 0.58rem;
		color: var(--ink-4);
	}

	.links a:hover {
		color: var(--ink-1);
	}

	.links a[aria-current='location'] {
		color: var(--ink-1);
	}

	.links a[aria-current='location'] .link-idx {
		color: var(--accent);
	}

	.tools {
		display: flex;
		align-items: center;
		justify-content: flex-end;
		gap: 0.35rem;
	}

	.cmd-btn,
	.lang-btn,
	.theme-btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.32rem;
		height: 1.9rem;
		padding: 0 0.55rem;
		border: 1px solid var(--line-strong);
		border-radius: var(--radius);
		background: var(--surface-1);
		font-family: var(--font-mono);
		font-size: 0.65rem;
		font-weight: 500;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--ink-2);
		text-decoration: none;
		cursor: pointer;
		white-space: nowrap;
		transition:
			border-color var(--motion-fast) var(--ease),
			color var(--motion-fast) var(--ease),
			background var(--motion-fast) var(--ease);
	}

	.lang-btn {
		min-width: 2.1rem;
		font-weight: 600;
	}

	.theme-btn {
		min-width: 4.6rem;
	}

	.theme-icon {
		font-size: 0.75rem;
		line-height: 1;
		color: var(--accent);
	}

	.cmd-btn:hover,
	.lang-btn:hover,
	.theme-btn:hover {
		border-color: var(--accent);
		color: var(--ink-1);
		background: var(--surface-2);
	}

	.accent-dots {
		display: none;
		align-items: center;
		gap: 0.35rem;
		padding: 0 0.45rem;
		height: 1.9rem;
		border: 1px solid var(--line);
		border-radius: var(--radius);
		background: var(--surface-1);
	}

	.accent-dot {
		width: 10px;
		height: 10px;
		border-radius: 50%;
		background: var(--dot-color);
		opacity: 0.45;
		transition:
			opacity var(--motion-fast) var(--ease),
			transform var(--motion-fast) var(--ease);
	}

	.accent-dot:hover,
	.accent-dot.active {
		opacity: 1;
		transform: scale(1.22);
	}

	.accent-cycle-mobile {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 2rem;
		height: 2rem;
		border: 1px solid var(--line);
		border-radius: var(--radius);
		background: var(--surface-1);
	}

	.active-accent-dot {
		width: 10px;
		height: 10px;
		border-radius: 50%;
		background: var(--accent);
		box-shadow: 0 0 8px var(--accent);
	}

	.burger {
		min-width: 36px;
		min-height: 36px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		font-family: var(--font-mono);
		font-size: 0.65rem;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		color: var(--ink-3);
		text-decoration: none;
		cursor: pointer;
	}

	.burger:hover {
		color: var(--ink-1);
	}

	.enceladus-pill {
		display: none;
		align-items: center;
		gap: 0.25rem;
		height: 1.9rem;
		padding: 0 0.6rem;
		border: 1px solid var(--accent-line);
		border-radius: var(--radius);
		background: var(--accent-soft);
		color: var(--accent);
		font-family: var(--font-mono);
		font-size: 0.64rem;
		font-weight: 600;
		letter-spacing: 0.1em;
		text-decoration: none;
	}

	.burger {
		position: relative;
	}

	.bars,
	.bars::before,
	.bars::after {
		display: block;
		width: 16px;
		height: 1px;
		background: var(--ink-1);
	}

	.bars::before,
	.bars::after {
		content: '';
		position: relative;
	}

	.bars::before {
		top: -5px;
	}

	.bars::after {
		top: 4px;
	}

	.bars.open {
		background: transparent;
	}

	.bars.open::before {
		top: 0;
		transform: rotate(45deg);
	}

	.bars.open::after {
		top: -1px;
		transform: rotate(-45deg);
	}

	.panel {
		position: fixed;
		top: var(--nav-h);
		left: 0;
		right: 0;
		bottom: 0;
		z-index: 39;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		padding: var(--space-4) var(--gutter) 5.5rem;
		background: var(--paper);
		border-top: 1px solid var(--line);
		overflow-y: auto;
	}

	.panel[hidden] {
		display: none;
	}

	.panel-links a {
		display: flex;
		align-items: center;
		justify-content: space-between;
		min-height: 3.2rem;
		border-bottom: 1px solid var(--line);
		color: var(--ink-1);
		text-decoration: none;
		font-size: clamp(1.25rem, 6vw, 2rem);
		font-weight: 500;
		letter-spacing: -0.02em;
	}

	.panel-links a small {
		font-family: var(--font-mono);
		font-size: 0.65rem;
		letter-spacing: 0.12em;
		color: var(--accent);
	}

	.panel-footer {
		display: grid;
		gap: var(--space-3);
		padding-top: var(--space-4);
	}

	.panel-accents {
		display: grid;
		gap: var(--space-2);
	}

	.panel-accent-row {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
	}

	.panel-accent-btn {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		padding: 0.35rem 0.65rem;
		border: 1px solid var(--line);
		border-radius: var(--radius);
		background: var(--surface-1);
		font-family: var(--font-mono);
		font-size: 0.62rem;
		text-transform: uppercase;
		color: var(--ink-2);
	}

	.panel-accent-btn.active {
		border-color: var(--accent);
		color: var(--ink-1);
	}

	.panel-accent-btn .dot {
		width: 8px;
		height: 8px;
		border-radius: 50%;
		background: var(--dot-color);
	}

	.panel-3d-cta {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 0.85rem var(--space-4);
		border: 1px solid var(--accent);
		border-radius: var(--radius);
		background: var(--accent-soft);
		color: var(--accent);
		font-family: var(--font-mono);
		font-size: 0.72rem;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		text-decoration: none;
	}

	.mobile-dock {
		position: fixed;
		bottom: 0.75rem;
		left: 50%;
		transform: translateX(-50%);
		z-index: 38;
		display: flex;
		align-items: center;
		gap: 0.2rem;
		padding: 0.3rem 0.4rem;
		border: 1px solid var(--line-strong);
		border-radius: 999px;
		background: color-mix(in srgb, var(--paper) 88%, transparent);
		backdrop-filter: blur(16px);
		box-shadow: 0 14px 34px -10px rgba(0, 0, 0, 0.65);
		max-width: calc(100vw - 1.5rem);
	}

	.dock-item {
		display: grid;
		justify-items: center;
		gap: 0.05rem;
		padding: 0.32rem 0.58rem;
		border-radius: 999px;
		text-decoration: none;
		color: var(--ink-3);
		font-family: var(--font-mono);
		transition:
			background var(--motion-fast) var(--ease),
			color var(--motion-fast) var(--ease);
	}

	.dock-idx {
		font-size: 0.5rem;
		letter-spacing: 0.08em;
		color: var(--ink-4);
	}

	.dock-lbl {
		font-size: 0.6rem;
		font-weight: 600;
		letter-spacing: 0.06em;
		text-transform: uppercase;
	}

	.dock-item.current {
		background: var(--accent-soft);
		color: var(--ink-1);
	}

	.dock-item.current .dock-idx {
		color: var(--accent);
	}

	.dock-cmd {
		border-left: 1px solid var(--line);
		color: var(--accent);
	}

	@media (min-width: 720px) {
		.accent-dots {
			display: inline-flex;
		}

		.accent-cycle-mobile {
			display: none;
		}

		.enceladus-pill {
			display: inline-flex;
		}
	}

	@media (min-width: 1120px) {
		.links {
			display: flex;
		}

		.burger,
		.panel,
		.mobile-dock {
			display: none;
		}
	}
</style>
