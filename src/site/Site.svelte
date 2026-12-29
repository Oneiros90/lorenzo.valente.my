<script lang="ts">
	import type { Attachment } from 'svelte/attachments';
	import profile from '$lib/config/profile.json';
	import socials from '$lib/config/socials.json';
	import { EMPTY_CHESS, fetchChessStats } from '$lib/chess';
	import { EMPTY_GITHUB_PROFILE, fetchGithubProjects } from '$lib/github';
	import { getDefaultLocale, getSiteStrings, loc, type Locale } from '$lib/i18n';
	import type { ChessConfig, GithubProfile, ProjectConfig } from '$lib/webgl/types';
	import {
		applyAccent,
		applyTheme,
		getInitialAccent,
		getInitialTheme,
		saveAccent,
		saveTheme,
		type Accent,
		type Theme
	} from './lib/theme';
	import Arsenal from './components/Arsenal.svelte';
	import Chess from './components/Chess.svelte';
	import CommandPalette from './components/CommandPalette.svelte';
	import Contact from './components/Contact.svelte';
	import EnceladusPortal from './components/EnceladusPortal.svelte';
	import Footer from './components/Footer.svelte';
	import Hero from './components/Hero.svelte';
	import Nav from './components/Nav.svelte';
	import Projects from './components/Projects.svelte';
	import Work from './components/Work.svelte';

	let locale = $state<Locale>(getDefaultLocale());
	let theme = $state<Theme>(getInitialTheme());
	let accent = $state<Accent>(getInitialAccent());
	let cmdOpen = $state(false);

	const strings = $derived(getSiteStrings(locale));
	const year = new Date().getFullYear();

	let githubProfile = $state.raw<GithubProfile>(EMPTY_GITHUB_PROFILE);
	let projects = $state.raw<ProjectConfig[]>([]);
	let githubError = $state(false);
	let chess = $state.raw<ChessConfig>(EMPTY_CHESS);
	let chessError = $state(false);

	function documentSettings(
		nextTheme: Theme,
		nextAccent: Accent,
		nextLocale: Locale,
		title: string
	): Attachment<HTMLElement> {
		return () => {
			applyTheme(nextTheme);
			applyAccent(nextAccent);
			document.documentElement.lang = nextLocale;
			document.title = title;
		};
	}

	const loadData: Attachment<HTMLElement> = () => {
		const ac = new AbortController();
		void fetchGithubProjects(ac.signal)
			.then((payload) => {
				githubProfile = payload.profile;
				projects = payload.projects;
				githubError = false;
			})
			.catch(() => {
				githubError = true;
			});
		void fetchChessStats(ac.signal)
			.then((data) => {
				chess = data;
				chessError = false;
			})
			.catch(() => {
				chessError = true;
			});
		return () => ac.abort();
	};

	function onlocale(next: Locale) {
		locale = next;
		const url = new URL(location.href);
		url.searchParams.set('lang', next);
		history.replaceState({}, '', url);
	}

	function ontheme(next: Theme) {
		theme = next;
		saveTheme(next);
	}

	function onaccent(next: Accent) {
		accent = next;
		saveAccent(next);
	}

	$effect(() => {
		const onGlobalKeyDown = (e: KeyboardEvent) => {
			if ((e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'K' || e.code === 'KeyK')) {
				e.preventDefault();
				e.stopPropagation();
				cmdOpen = !cmdOpen;
			}
		};

		window.addEventListener('keydown', onGlobalKeyDown, { capture: true });
		return () => {
			window.removeEventListener('keydown', onGlobalKeyDown, { capture: true });
		};
	});
</script>

<svelte:head>
	<title>{strings.meta.title}</title>
	<meta name="description" content={strings.meta.description} />
</svelte:head>

<div class="grain" aria-hidden="true"></div>

<div
	class="site"
	{@attach documentSettings(theme, accent, locale, strings.meta.title)}
	{@attach loadData}
>
	<a class="skip-link" href="#main-content">{strings.nav.skip}</a>
	<Nav
		{strings}
		{locale}
		{theme}
		{accent}
		name={profile.bio.name}
		{onlocale}
		{ontheme}
		{onaccent}
		oncmd={() => (cmdOpen = true)}
	/>
	<main id="main-content" tabindex="-1">
		<Hero
			{strings}
			name={profile.bio.name}
			role={loc(profile.bio.specialization, locale)}
			description={loc(profile.bio.description, locale)}
			cvUrl={profile.cvUrl}
			born={loc(profile.bio.born, locale)}
			place={loc(profile.bio.place, locale)}
			workplace={loc(profile.bio.workplace, locale)}
			{theme}
			companies={profile.companies}
			githubProjectCount={projects.length || githubProfile.publicRepos || 0}
		/>
		<Arsenal {strings} />
		<Work {strings} companies={profile.companies} {locale} />
		<Projects {strings} profile={githubProfile} {projects} error={githubError} {locale} />
		<EnceladusPortal {strings} />
		<Chess {strings} {chess} error={chessError} />
		<Contact {strings} {socials} />
	</main>
	<Footer {strings} {year} {locale} vatNumber={profile.vatNumber} />
	<CommandPalette
		open={cmdOpen}
		{strings}
		{locale}
		{theme}
		{accent}
		cvUrl={profile.cvUrl}
		onclose={() => (cmdOpen = false)}
		{onlocale}
		{ontheme}
		{onaccent}
	/>
</div>
