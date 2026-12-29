<script lang="ts">
	import type { Locale, SiteLocaleData } from "$lib/i18n";

	interface Props {
		strings: SiteLocaleData;
		year: number;
		locale: Locale;
		vatNumber: string;
	}

	let { strings, year, locale, vatNumber }: Props = $props();
</script>

<footer class="footer">
	<div class="footer-grid">
		<div class="cluster">
			<p>{strings.meta.title} · {year}</p>
			<p>{strings.footer.vat} {vatNumber}</p>
		</div>
		<div class="cluster end">
			<div class="footer-links">
				<a class="enceladus" href="/enceladus/"
					>{strings.nav.enceladus} ↗</a
				>
				<a href={`/privacy/?lang=${locale}`}>{strings.footer.privacy}</a>
				<a href="#bio">{strings.footer.back} ↑</a>
			</div>
			<p class="rights">{strings.footer.rights}</p>
		</div>
	</div>
</footer>

<style>
	.footer {
		padding: var(--space-4) var(--gutter) 5.5rem;
		border-top: 1px solid var(--line);
		background: var(--surface-1);
		font-family: var(--font-mono);
		font-size: 0.68rem;
		letter-spacing: 0.08em;
		color: var(--ink-3);
	}

	.footer-grid {
		display: grid;
		gap: var(--space-3);
		width: min(100%, calc(var(--grid-max) - (var(--gutter) * 2)));
		margin-inline: auto;
	}

	.cluster {
		display: grid;
		gap: var(--space-1);
		align-content: start;
	}

	.footer-links {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-3);
	}

	a {
		width: fit-content;
		color: var(--ink-1);
		text-decoration: none;
		transition: color var(--motion-fast) var(--ease);
	}

	a:hover {
		color: var(--accent);
	}

	.enceladus {
		text-transform: uppercase;
		letter-spacing: 0.12em;
		color: var(--accent);
	}

	@media (min-width: 900px) {
		.footer {
			padding-bottom: var(--space-5);
		}

		.footer-grid {
			grid-template-columns: 1fr 1fr;
			align-items: start;
		}

		.cluster.end {
			justify-items: end;
			text-align: right;
		}
	}
</style>
