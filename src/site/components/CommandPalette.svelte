<script lang="ts">
	import type { Locale, SiteLocaleData } from '$lib/i18n';
	import { ACCENT_PRESETS, type Accent, type Theme } from '../lib/theme';

	interface Props {
		open: boolean;
		strings: SiteLocaleData;
		locale: Locale;
		theme: Theme;
		accent: Accent;
		cvUrl: string;
		onclose: () => void;
		onlocale: (locale: Locale) => void;
		ontheme: (theme: Theme) => void;
		onaccent: (accent: Accent) => void;
	}

	let {
		open,
		strings,
		locale,
		theme,
		accent,
		cvUrl,
		onclose,
		onlocale,
		ontheme,
		onaccent
	}: Props = $props();

	let query = $state('');
	let selectedIndex = $state(0);
	let inputEl = $state<HTMLInputElement | null>(null);

	interface CommandItem {
		id: string;
		group: string;
		label: string;
		badge: string;
		color?: string;
		run: () => void;
	}

	const items = $derived.by<CommandItem[]>(() => {
		const navGroup = strings.cmd.navGroup;
		const actGroup = strings.cmd.actGroup;
		const accGroup = strings.nav.accent;

		const list: CommandItem[] = [
			{
				id: 'act-cv',
				group: actGroup,
				label: strings.cmd.downloadCv,
				badge: 'PDF ↗',
				run: () => {
					window.open(cvUrl, '_blank', 'noopener');
					onclose();
				}
			},
			{
				id: 'act-3d',
				group: actGroup,
				label: strings.cmd.launch3d,
				badge: 'WEBGL2 ↗',
				run: () => {
					location.href = '/enceladus/';
				}
			},
			{
				id: 'act-email',
				group: actGroup,
				label: `${strings.cmd.copyEmail} (lorenzo@valente.my)`,
				badge: 'CLIPBOARD',
				run: () => {
					void navigator.clipboard?.writeText('lorenzo@valente.my');
					onclose();
				}
			},
			{
				id: 'act-theme',
				group: actGroup,
				label: `${strings.cmd.toggleTheme} (${theme === 'dark' ? strings.nav.themeLight : strings.nav.themeDark})`,
				badge: theme.toUpperCase(),
				run: () => {
					ontheme(theme === 'dark' ? 'light' : 'dark');
					onclose();
				}
			},
			{
				id: 'act-lang',
				group: actGroup,
				label: `${strings.cmd.switchLang} (${locale === 'it' ? 'EN' : 'IT'})`,
				badge: locale.toUpperCase(),
				run: () => {
					onlocale(locale === 'it' ? 'en' : 'it');
					onclose();
				}
			},
			{
				id: 'nav-bio',
				group: navGroup,
				label: `00 // ${strings.nav.bio}`,
				badge: '#bio',
				run: () => jump('#bio')
			},
			{
				id: 'nav-arsenal',
				group: navGroup,
				label: `01 // ${strings.nav.arsenal}`,
				badge: '#arsenal',
				run: () => jump('#arsenal')
			},
			{
				id: 'nav-work',
				group: navGroup,
				label: `02 // ${strings.nav.work}`,
				badge: '#work',
				run: () => jump('#work')
			},
			{
				id: 'nav-projects',
				group: navGroup,
				label: `03 // ${strings.nav.projects}`,
				badge: '#projects',
				run: () => jump('#projects')
			},
			{
				id: 'nav-portal',
				group: navGroup,
				label: `04 // ${strings.nav.enceladus}`,
				badge: '#portal',
				run: () => jump('#portal')
			},
			{
				id: 'nav-chess',
				group: navGroup,
				label: `05 // ${strings.nav.chess}`,
				badge: '#chess',
				run: () => jump('#chess')
			},
			{
				id: 'nav-contact',
				group: navGroup,
				label: `06 // ${strings.nav.contact}`,
				badge: '#contact',
				run: () => jump('#contact')
			},
			...ACCENT_PRESETS.map((preset) => ({
				id: `acc-${preset.id}`,
				group: accGroup,
				label: `${accGroup}: ${preset.label}`,
				badge: accent === preset.id ? 'ACTIVE' : preset.id.toUpperCase(),
				color: preset.hex,
				run: () => {
					onaccent(preset.id);
					onclose();
				}
			}))
		];

		const q = query.trim().toLowerCase();
		if (!q) return list;
		return list.filter(
			(it) =>
				it.label.toLowerCase().includes(q) ||
				it.group.toLowerCase().includes(q) ||
				it.badge.toLowerCase().includes(q)
		);
	});

	function jump(hash: string) {
		onclose();
		const target = document.querySelector<HTMLElement>(hash);
		if (target) {
			target.scrollIntoView({ behavior: 'smooth' });
			history.replaceState({}, '', hash);
		} else {
			location.hash = hash;
		}
	}

	$effect(() => {
		if (open) {
			query = '';
			selectedIndex = 0;
			requestAnimationFrame(() => inputEl?.focus());
		}
	});

	function onKeyDown(e: KeyboardEvent) {
		if (!open) return;

		if (e.key === 'Escape') {
			e.preventDefault();
			onclose();
		} else if (e.key === 'ArrowDown') {
			e.preventDefault();
			if (items.length > 0) {
				selectedIndex = (selectedIndex + 1) % items.length;
			}
		} else if (e.key === 'ArrowUp') {
			e.preventDefault();
			if (items.length > 0) {
				selectedIndex = (selectedIndex - 1 + items.length) % items.length;
			}
		} else if (e.key === 'Enter') {
			e.preventDefault();
			const current = items[selectedIndex];
			if (current) current.run();
		}
	}
</script>

<svelte:window onkeydown={onKeyDown} />

{#if open}
	<div
		class="cmd-backdrop"
		role="presentation"
		onclick={(e) => {
			if (e.target === e.currentTarget) onclose();
		}}
	>
		<div
			class="cmd-modal technical-frame"
			role="dialog"
			aria-modal="true"
			aria-label="Command Palette"
		>
			<div class="cmd-search-bar">
				<span class="cmd-prompt meta" aria-hidden="true">⌘K //</span>
				<input
					bind:this={inputEl}
					type="search"
					class="cmd-input"
					placeholder={strings.cmd.placeholder}
					value={query}
					oninput={(e) => {
						query = (e.currentTarget as HTMLInputElement).value;
						selectedIndex = 0;
					}}
				/>
				<button type="button" class="cmd-esc meta" onclick={onclose}>ESC</button>
			</div>

			<div class="cmd-list" role="listbox">
				{#each items as item, idx (item.id)}
					{#if idx === 0 || items[idx - 1]?.group !== item.group}
						<div class="cmd-group-label meta">{item.group}</div>
					{/if}
					<button
						type="button"
						role="option"
						aria-selected={idx === selectedIndex}
						class={['cmd-item', { selected: idx === selectedIndex }]}
						onpointerenter={() => (selectedIndex = idx)}
						onclick={item.run}
					>
						<span class="cmd-item-left">
							{#if item.color}
								<span class="cmd-color-dot" style:background={item.color}></span>
							{/if}
							<span>{item.label}</span>
						</span>
						<span class="cmd-badge meta">{item.badge}</span>
					</button>
				{/each}
			</div>

			<div class="cmd-footer meta">
				<span>{strings.cmd.escHint}</span>
				<span>VALENTE OS // WORKSTATION v2.6</span>
			</div>
		</div>
	</div>
{/if}

<style>
	.cmd-backdrop {
		position: fixed;
		inset: 0;
		z-index: 90;
		display: grid;
		align-items: start;
		justify-items: center;
		padding: clamp(3.5rem, 11vh, 7.5rem) var(--gutter) var(--space-4);
		background: rgba(5, 6, 9, 0.72);
		backdrop-filter: blur(10px);
	}

	.cmd-modal {
		width: min(100%, 40rem);
		max-height: min(76vh, 36rem);
		display: grid;
		grid-template-rows: auto 1fr auto;
		background: var(--paper);
		border-color: var(--accent-line);
		box-shadow:
			0 28px 80px -16px rgba(0, 0, 0, 0.75),
			0 0 40px -12px var(--accent-glow);
		overflow: hidden;
	}

	.cmd-search-bar {
		display: grid;
		grid-template-columns: auto 1fr auto;
		align-items: center;
		gap: var(--space-2);
		padding: var(--space-3) var(--space-4);
		border-bottom: 1px solid var(--line);
		background: var(--surface-1);
	}

	.cmd-prompt {
		color: var(--accent);
	}

	.cmd-input {
		width: 100%;
		border: none;
		background: transparent;
		color: var(--ink-1);
		font-family: var(--font-sans);
		font-size: 0.98rem;
		outline: none;
	}

	.cmd-input::placeholder {
		color: var(--ink-3);
	}

	.cmd-esc {
		padding: 0.22rem 0.5rem;
		border: 1px solid var(--line);
		border-radius: var(--radius);
		background: var(--paper);
	}

	.cmd-list {
		overflow-y: auto;
		padding: var(--space-2);
		display: grid;
		align-content: start;
		gap: 2px;
	}

	.cmd-group-label {
		padding: var(--space-2) var(--space-3) 0.25rem;
		font-size: 0.6rem;
		color: var(--accent);
	}

	.cmd-item {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: var(--space-3);
		width: 100%;
		padding: 0.62rem var(--space-3);
		border-radius: var(--radius);
		text-align: left;
		font-size: 0.9rem;
		color: var(--ink-2);
		transition:
			background var(--motion-fast) var(--ease),
			color var(--motion-fast) var(--ease);
	}

	.cmd-item.selected {
		background: var(--accent-soft);
		color: var(--ink-1);
	}

	.cmd-item-left {
		display: inline-flex;
		align-items: center;
		gap: 0.55rem;
	}

	.cmd-color-dot {
		width: 9px;
		height: 9px;
		border-radius: 50%;
	}

	.cmd-badge {
		font-size: 0.62rem;
		color: var(--ink-3);
	}

	.cmd-item.selected .cmd-badge {
		color: var(--accent);
	}

	.cmd-footer {
		display: flex;
		justify-content: space-between;
		gap: var(--space-2);
		padding: 0.55rem var(--space-4);
		border-top: 1px solid var(--line);
		background: var(--surface-1);
		font-size: 0.6rem;
	}
</style>
