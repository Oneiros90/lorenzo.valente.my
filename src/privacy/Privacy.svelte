<script lang="ts">
	import profile from '$lib/config/profile.json';
	import socials from '$lib/config/socials.json';
	import { getDefaultLocale, loc, type Locale } from '$lib/i18n';
	import en from '$lib/i18n/privacy/en.json';
	import it from '$lib/i18n/privacy/it.json';

	let locale = $state<Locale>(getDefaultLocale());
	const text = $derived(locale === 'it' ? it : en);
	const email = socials.find((s) => s.id === 'mail')!.url.replace('mailto:', '');

	$effect(() => {
		document.documentElement.lang = locale;
		document.title = `${text.title} | ${profile.bio.name}`;
	});

	function switchLocale() {
		locale = locale === 'it' ? 'en' : 'it';
		const url = new URL(location.href);
		url.searchParams.set('lang', locale);
		history.replaceState({}, '', url);
	}
</script>

<div class="grain" aria-hidden="true"></div>

<main class="page">
	<nav class="bar">
		<a href={`/?lang=${locale}`}>← {text.home}</a>
		<button type="button" onclick={switchLocale}>{text.switchLang}</button>
	</nav>

	<h1>{text.title}</h1>
	<p class="updated">{text.updated}</p>
	<p class="summary">{text.summary}</p>

	<section>
		<h2>{text.controller}</h2>
		<p>
			{profile.bio.name}, {loc(profile.bio.place, locale)}<br />
			{text.vat}
			{profile.vatNumber}<br />
			<a href={`mailto:${email}`}>{email}</a>
		</p>
	</section>

	{#each text.sections as section (section.title)}
		<section>
			<h2>{section.title}</h2>
			{#each section.body as paragraph (paragraph)}
				<p>{paragraph}</p>
			{/each}
			{#if section.links}
				<ul>
					{#each section.links as link (link.url)}
						<li><a href={link.url} target="_blank" rel="noopener noreferrer">{link.label} ↗</a></li>
					{/each}
				</ul>
			{/if}
		</section>
	{/each}
</main>

<style>
	.page {
		position: relative;
		z-index: 1;
		width: min(100%, calc(var(--measure) + (var(--gutter) * 2)));
		margin-inline: auto;
		padding: var(--space-4) var(--gutter) var(--space-6);
		line-height: 1.6;
		color: var(--ink-2);
	}

	.bar {
		display: flex;
		justify-content: space-between;
		gap: var(--space-3);
		margin-bottom: var(--space-5);
		font-family: var(--font-mono);
		font-size: 0.8rem;
	}

	.bar a,
	.bar button {
		min-height: 44px;
		display: inline-flex;
		align-items: center;
		color: var(--ink-1);
		text-decoration: none;
	}

	.bar a:hover,
	.bar button:hover {
		color: var(--accent);
	}

	h1 {
		font-size: clamp(1.9rem, 5vw, 2.8rem);
		line-height: 1.1;
		letter-spacing: -0.03em;
		color: var(--ink-1);
	}

	.updated {
		margin-top: var(--space-2);
		font-family: var(--font-mono);
		font-size: 0.78rem;
		color: var(--ink-3);
	}

	.summary {
		margin-top: var(--space-4);
		font-size: 1.12rem;
		color: var(--ink-1);
	}

	section {
		margin-top: var(--space-5);
	}

	h2 {
		margin-bottom: var(--space-2);
		font-size: 1.2rem;
		color: var(--ink-1);
	}

	section p + p,
	ul {
		margin-top: var(--space-2);
	}

	ul {
		list-style: none;
	}

	section a {
		color: var(--accent);
		overflow-wrap: anywhere;
	}
</style>
