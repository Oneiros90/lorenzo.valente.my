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
		<div class="desktop-tools">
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
		</div>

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
		<!-- Mobile System Controls: Theme, Language, Command Palette -->
		<div class="panel-sys-controls">
			<span class="meta">{locale === 'it' ? 'CONTROLLI' : 'CONTROLS'}</span>
			<div class="panel-ctrl-row">
				<button
					type="button"
					class="panel-ctrl-btn"
					onclick={() => onlocale(locale === 'it' ? 'en' : 'it')}
					aria-label={locale === 'it' ? 'Passa all’inglese' : 'Switch to Italian'}
				>
					<span class="ctrl-tag">{locale === 'it' ? 'LINGUA' : 'LANG'}</span>
					<span class="ctrl-val">{locale.toUpperCase()}</span>
				</button>

				<button
					type="button"
					class="panel-ctrl-btn"
					onclick={() => ontheme(theme === 'dark' ? 'light' : 'dark')}
					aria-label={themeLabel}
				>
					<span class="ctrl-tag">{locale === 'it' ? 'TEMA' : 'THEME'}</span>
					<span class="ctrl-val">
						<span class="theme-icon" aria-hidden="true">{theme === 'dark' ? '☀' : '☾'}</span>
						{themeLabel}
					</span>
				</button>

				<button
					type="button"
					class="panel-ctrl-btn"
					onclick={() => {
						close();
						oncmd();
					}}
					aria-label="Command Palette"
				>
					<span class="ctrl-tag">{locale === 'it' ? 'COMANDI' : 'CMD'}</span>
					<span class="ctrl-val">⌘K</span>
				</button>
			</div>
		</div>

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
	<a
		class={['dock-item', { current: active === 'bio' }]}
		href="#bio"
		title={strings.nav.bio}
		aria-label={strings.nav.bio}
	>
		<span class="dock-icon" aria-hidden="true">
			<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
				<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
				<circle cx="12" cy="7" r="4" />
			</svg>
		</span>
		<span class="dock-lbl">{locale === 'it' ? 'Bio' : 'Bio'}</span>
	</a>

	<a
		class={['dock-item', { current: active === 'arsenal' }]}
		href="#arsenal"
		title={strings.nav.arsenal}
		aria-label={strings.nav.arsenal}
	>
		<span class="dock-icon" aria-hidden="true">
			<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
				<polygon points="12 2 2 7 12 12 22 7 12 2" />
				<polyline points="2 17 12 22 22 17" />
				<polyline points="2 12 12 17 22 12" />
			</svg>
		</span>
		<span class="dock-lbl">{locale === 'it' ? 'Stack' : 'Stack'}</span>
	</a>

	<a
		class={['dock-item', { current: active === 'work' }]}
		href="#work"
		title={strings.nav.work}
		aria-label={strings.nav.work}
	>
		<span class="dock-icon" aria-hidden="true">
			<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
				<rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
				<path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
			</svg>
		</span>
		<span class="dock-lbl">{locale === 'it' ? 'Carriera' : 'Career'}</span>
	</a>

	<a
		class={['dock-item', { current: active === 'projects' }]}
		href="#projects"
		title={strings.nav.projects}
		aria-label={strings.nav.projects}
	>
		<span class="dock-icon" aria-hidden="true">
			<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
				<polyline points="16 18 22 12 16 6" />
				<polyline points="8 6 2 12 8 18" />
			</svg>
		</span>
		<span class="dock-lbl">{locale === 'it' ? 'Progetti' : 'Projects'}</span>
	</a>

	<a
		class={['dock-item', { current: active === 'contact' }]}
		href="#contact"
		title={strings.nav.contact}
		aria-label={strings.nav.contact}
	>
		<span class="dock-icon" aria-hidden="true">
			<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
				<path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
				<polyline points="22,6 12,13 2,6" />
			</svg>
		</span>
		<span class="dock-lbl">{locale === 'it' ? 'Contatti' : 'Contact'}</span>
	</a>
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

	.desktop-tools {
		display: none;
		align-items: center;
		gap: 0.35rem;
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

	.panel-sys-controls {
		display: grid;
		gap: var(--space-2);
	}

	.panel-ctrl-row {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 0.4rem;
	}

	.panel-ctrl-btn {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.25rem;
		min-height: 3.4rem;
		padding: 0.55rem 0.4rem;
		border: 1px solid var(--line-strong);
		border-radius: var(--radius);
		background: var(--surface-1);
		font-family: var(--font-mono);
		text-transform: uppercase;
		text-align: center;
		cursor: pointer;
		transition:
			border-color var(--motion-fast) var(--ease),
			background var(--motion-fast) var(--ease);
	}

	.panel-ctrl-btn:hover {
		border-color: var(--accent);
		background: var(--surface-2);
	}

	.ctrl-tag {
		font-size: 0.54rem;
		letter-spacing: 0.1em;
		color: var(--ink-4);
	}

	.ctrl-val {
		display: inline-flex;
		align-items: center;
		gap: 0.3rem;
		font-size: 0.74rem;
		font-weight: 600;
		color: var(--ink-1);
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
		gap: 0.15rem;
		padding: 0.28rem 0.4rem;
		border: 1px solid var(--line-strong);
		border-radius: 999px;
		background: color-mix(in srgb, var(--paper) 90%, transparent);
		backdrop-filter: blur(18px);
		box-shadow: 0 14px 34px -10px rgba(0, 0, 0, 0.65);
		max-width: calc(100vw - 1rem);
		overflow-x: auto;
		scrollbar-width: none;
	}

	.mobile-dock::-webkit-scrollbar {
		display: none;
	}

	.dock-item {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.18rem;
		padding: 0.28rem 0.5rem;
		border-radius: 999px;
		text-decoration: none;
		color: var(--ink-3);
		font-family: var(--font-mono);
		transition:
			background var(--motion-fast) var(--ease),
			color var(--motion-fast) var(--ease);
	}

	.dock-icon {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		line-height: 1;
		color: var(--ink-3);
		transition:
			color var(--motion-fast) var(--ease),
			transform var(--motion-fast) var(--ease);
	}

	.dock-lbl {
		font-size: 0.5rem;
		font-weight: 600;
		letter-spacing: 0.05em;
		text-transform: uppercase;
		white-space: nowrap;
		line-height: 1;
	}

	.dock-item.current {
		background: var(--accent-soft);
		color: var(--ink-1);
	}

	.dock-item.current .dock-icon {
		color: var(--accent);
		transform: scale(1.1);
	}

	.dock-item.current .dock-lbl {
		color: var(--ink-1);
	}

	@media (min-width: 1120px) {
		.desktop-tools {
			display: inline-flex;
		}

		.accent-dots {
			display: inline-flex;
		}

		.enceladus-pill {
			display: inline-flex;
		}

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
