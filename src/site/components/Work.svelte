<script lang="ts">
	import { displayUrl } from "$lib/format";
	import {
		colorToHex,
		loc,
		type Locale,
		type SiteLocaleData,
	} from "$lib/i18n";
	import type { CompanyConfig } from "$lib/webgl/types";
	import { scrollScene } from "../lib/scroll";
	import SectionHead from "./SectionHead.svelte";

	interface Props {
		strings: SiteLocaleData;
		companies: CompanyConfig[];
		locale: Locale;
	}

	let { strings, companies, locale }: Props = $props();

	let viewMode = $state<"detailed" | "compact">("detailed");
	let selectedCompany = $state<string>("all");

	const filteredCompanies = $derived(
		selectedCompany === "all"
			? companies
			: companies.filter((c) => c.id === selectedCompany),
	);

	const totalYears = $derived(companies.reduce((acc, c) => acc + c.years, 0));

	function hideImg(event: Event) {
		const img = event.currentTarget;
		if (img instanceof HTMLImageElement) img.hidden = true;
	}

	function yearsLabel(years: number) {
		return `${years} ${years === 1 ? strings.work.year : strings.work.years}`;
	}

	function startYear(period: string) {
		return period.match(/\d{4}/)?.[0] ?? "";
	}
</script>

<section id="work" class="section work-section" {@attach scrollScene()}>
	<SectionHead index={strings.work.index} kicker={strings.work.kicker}>
		<div class="view-switcher" role="group" aria-label="Career view mode">
			<button
				type="button"
				class={["view-btn", { active: viewMode === "detailed" }]}
				onclick={() => (viewMode = "detailed")}
				title={strings.work.viewDetailed}
				aria-label={strings.work.viewDetailed}
			>
				<span class="view-icon" aria-hidden="true">
					<svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor">
						<rect x="1" y="1" width="6" height="6" rx="1" />
						<rect x="9" y="1" width="6" height="6" rx="1" />
						<rect x="1" y="9" width="6" height="6" rx="1" />
						<rect x="9" y="9" width="6" height="6" rx="1" />
					</svg>
				</span>
				<span class="view-text">{strings.work.viewDetailed}</span>
			</button>
			<button
				type="button"
				class={["view-btn", { active: viewMode === "compact" }]}
				onclick={() => (viewMode = "compact")}
				title={strings.work.viewCompact}
				aria-label={strings.work.viewCompact}
			>
				<span class="view-icon" aria-hidden="true">
					<svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor">
						<rect x="1" y="2" width="14" height="2.5" rx="0.5" />
						<rect x="1" y="6.75" width="14" height="2.5" rx="0.5" />
						<rect x="1" y="11.5" width="14" height="2.5" rx="0.5" />
					</svg>
				</span>
				<span class="view-text">{strings.work.viewCompact}</span>
			</button>
		</div>
	</SectionHead>

	<!-- Interactive Proportional Career Bar & Studio Filter -->
	<div class="career-cockpit technical-frame">
		<div class="spectrum-bar" aria-hidden="true">
			{#each companies as company (company.id)}
				{@const share = Math.max(
					12,
					Math.round((company.years / Math.max(1, totalYears)) * 100),
				)}
				<button
					type="button"
					class={[
						"spectrum-seg",
						{
							active:
								selectedCompany === "all" ||
								selectedCompany === company.id,
						},
					]}
					style:flex={`${share} 1 0%`}
					style:--studio-col={colorToHex(company.colorA)}
					onclick={() =>
						(selectedCompany =
							selectedCompany === company.id
								? "all"
								: company.id)}
					tabindex="-1"
				>
					<span class="seg-year"
						>{startYear(loc(company.period, locale))}</span
					>
					<span class="seg-name">{company.name}</span>
				</button>
			{/each}
		</div>

		<div
			class="filter-pills"
			role="tablist"
			aria-label={strings.work.chronology}
		>
			<button
				type="button"
				class={["filter-pill", { active: selectedCompany === "all" }]}
				onclick={() => (selectedCompany = "all")}
			>
				<span>{strings.work.allCompanies}</span>
				<small>{companies.length}</small>
			</button>
			{#each companies as company (company.id)}
				<button
					type="button"
					class={[
						"filter-pill",
						{ active: selectedCompany === company.id },
					]}
					style:--studio-col={colorToHex(company.colorA)}
					onclick={() =>
						(selectedCompany =
							selectedCompany === company.id
								? "all"
								: company.id)}
				>
					<span class="studio-dot"></span>
					<span>{company.name}</span>
					<small>{yearsLabel(company.years)}</small>
				</button>
			{/each}
		</div>
	</div>

	{#if viewMode === "compact"}
		<!-- Executive Compact CV Table View -->
		<div class="cv-table-wrap technical-frame">
			<table class="cv-table">
				<thead>
					<tr class="meta">
						<th>{strings.work.period}</th>
						<th>Studio</th>
						<th>{strings.work.role}</th>
						<th>{strings.work.projects}</th>
					</tr>
				</thead>
				<tbody>
					{#each filteredCompanies as company (company.id)}
						<tr style:--studio-col={colorToHex(company.colorA)}>
							<td class="col-period meta">
								<div>{loc(company.period, locale)}</div>
								<span class="duration-chip"
									>{yearsLabel(company.years)}</span
								>
							</td>
							<td class="col-studio">
								<div class="studio-title">
									<span class="studio-dot"></span>
									<strong>{company.name}</strong>
								</div>
							</td>
							<td class="col-role">
								<div class="role-badge">
									{loc(company.role, locale)}
								</div>
								<p class="compact-desc">
									{loc(company.description, locale)}
								</p>
							</td>
							<td class="col-projects">
								<div class="compact-projects">
									{#each company.projects as prj (prj.id)}
										<a
											class="compact-prj-pill"
											href={prj.url}
											target="_blank"
											rel="noopener"
										>
											<span>{loc(prj.name, locale)}</span>
											<span aria-hidden="true">↗</span>
										</a>
									{/each}
								</div>
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{:else}
		<!-- Detailed Showcase View -->
		<div class="chronology editorial-grid">
			<aside class="timeline" aria-label={strings.work.chronology}>
				<div class="timeline-sticky technical-frame">
					<p class="timeline-head meta">
						{strings.work.chronology} // 2013—2026
					</p>
					<ol>
						{#each companies as company, idx (company.id)}
							<li style:--studio-col={colorToHex(company.colorA)}>
								<a
									href={`#work-${company.id}`}
									onclick={() => (selectedCompany = "all")}
								>
									<span class="tl-year"
										>{startYear(
											loc(company.period, locale),
										)}</span
									>
									<span class="tl-info">
										<strong>{company.name}</strong>
										<small
											>{loc(company.role, locale)}</small
										>
									</span>
									<span class="tl-idx">0{idx + 1}</span>
								</a>
							</li>
						{/each}
					</ol>
				</div>
			</aside>

			<div class="stages">
				{#each filteredCompanies as company, index (company.id)}
					<article
						id={`work-${company.id}`}
						class="stage technical-frame"
						style:--studio-col={colorToHex(company.colorA)}
					>
						<header class="stage-head">
							<div class="stage-topline meta">
								<span class="stage-badge">
									<span class="studio-dot"></span>
									STAGE {String(index + 1).padStart(2, "0")} /
									{String(filteredCompanies.length).padStart(
										2,
										"0",
									)}
								</span>
								<span class="stage-period">
									{loc(company.period, locale)} ·
									<b>{yearsLabel(company.years)}</b>
								</span>
							</div>

							<div class="stage-title-row">
								<h2>{company.name}</h2>
								<p class="stage-role">
									{loc(company.role, locale)}
								</p>
							</div>
						</header>

						<div class="blurb">
							<p>{loc(company.description, locale)}</p>
						</div>

						{#if company.projects.length}
							<div class="selected">
								<div class="selected-head meta">
									<span>{strings.work.projects}</span>
									<span
										>{String(
											company.projects.length,
										).padStart(2, "0")} UNIT</span
									>
								</div>

								<ul class="project-plates">
									{#each company.projects as project, pIdx (project.id)}
										<li>
											<a
												class="plate technical-frame interactive"
												href={project.url}
												target="_blank"
												rel="noopener"
											>
												<span class="media">
													<span
														class="plate-idx meta"
													>
														{String(
															pIdx + 1,
														).padStart(2, "0")}
													</span>
													{#if project.imageUrl}
														<img
															src={project.imageUrl}
															alt={loc(
																project.name,
																locale,
															)}
															loading="lazy"
															decoding="async"
															referrerpolicy="no-referrer"
															onerror={hideImg}
														/>
													{/if}
												</span>
												<span class="plate-body">
													<span
														class="plate-title-row"
													>
														<strong
															>{loc(
																project.name,
																locale,
															)}</strong
														>
														<span
															class="plate-arrow"
															aria-hidden="true"
															>↗</span
														>
													</span>
													<span class="desc"
														>{loc(
															project.description,
															locale,
														)}</span
													>
													<span class="url meta"
														>{displayUrl(
															project.url,
														)}</span
													>
												</span>
											</a>
										</li>
									{/each}
								</ul>
							</div>
						{/if}
					</article>
				{/each}
			</div>
		</div>
	{/if}
</section>

<style>
	.view-switcher {
		display: inline-flex;
		align-items: center;
		border: 1px solid var(--line-strong);
		border-radius: var(--radius);
		background: var(--surface-1);
		overflow: hidden;
		flex-shrink: 0;
	}

	.view-btn {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		min-height: 1.85rem;
		padding: 0.3rem 0.55rem;
		font-family: var(--font-mono);
		font-size: 0.64rem;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--ink-3);
		border-right: 1px solid var(--line);
		transition:
			background-color var(--motion-fast) var(--ease),
			color var(--motion-fast) var(--ease);
	}

	.view-btn:last-child {
		border-right: 0;
	}

	.view-btn.active {
		background: var(--accent);
		color: #050506;
		font-weight: 600;
	}

	.view-icon {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		line-height: 1;
	}

	.view-text {
		display: none;
	}

	@media (min-width: 640px) {
		.view-btn {
			padding: 0.35rem 0.75rem;
		}

		.view-text {
			display: inline;
		}
	}

	/* Career Cockpit Bar */
	.career-cockpit {
		margin-bottom: var(--space-5);
		background: var(--surface-1);
		overflow: hidden;
	}

	.spectrum-bar {
		display: none;
		border-bottom: 1px solid var(--line);
	}

	.spectrum-seg {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 0.18rem;
		padding: 0.85rem 1.1rem;
		border-right: 1px solid var(--line);
		border-top: 3px solid var(--studio-col, var(--accent));
		background: var(--surface-1);
		text-align: left;
		opacity: 0.45;
		transition:
			opacity var(--motion-fast) var(--ease),
			background-color var(--motion-fast) var(--ease);
	}

	.spectrum-seg:first-child {
		padding-left: 1.25rem;
	}

	.spectrum-seg:last-child {
		border-right: 0;
	}

	.spectrum-seg.active,
	.spectrum-seg:hover {
		opacity: 1;
		background: color-mix(
			in srgb,
			var(--studio-col, var(--accent)) 10%,
			var(--surface-1)
		);
	}

	.seg-year {
		font-family: var(--font-mono);
		font-size: 0.62rem;
		color: var(--studio-col, var(--accent));
		font-weight: 600;
	}

	.seg-name {
		font-size: 0.82rem;
		font-weight: 600;
		color: var(--ink-1);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		max-width: 100%;
	}

	.filter-pills {
		display: flex;
		flex-wrap: wrap;
		gap: 0.45rem;
		padding: 0.9rem 1.1rem;
	}

	.filter-pill {
		display: inline-flex;
		align-items: center;
		gap: 0.45rem;
		min-height: 2.1rem;
		padding: 0.25rem 0.7rem;
		border: 1px solid var(--line-strong);
		border-radius: var(--radius);
		background: var(--surface-2);
		font-family: var(--font-mono);
		font-size: 0.66rem;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--ink-2);
		transition:
			border-color var(--motion-fast) var(--ease),
			color var(--motion-fast) var(--ease),
			background-color var(--motion-fast) var(--ease);
	}

	.filter-pill:hover {
		color: var(--ink-1);
		border-color: var(--studio-col, var(--accent));
	}

	.filter-pill.active {
		color: var(--ink-1);
		border-color: var(--studio-col, var(--accent));
		background: color-mix(
			in srgb,
			var(--studio-col, var(--accent)) 16%,
			var(--surface-2)
		);
	}

	.filter-pill small {
		color: var(--ink-4);
		font-size: 0.6rem;
	}

	.studio-dot {
		width: 7px;
		height: 7px;
		border-radius: 50%;
		background: var(--studio-col, var(--accent));
		flex-shrink: 0;
	}

	/* Compact CV Table View */
	.cv-table-wrap {
		overflow-x: auto;
		background: var(--surface-1);
	}

	.cv-table {
		width: 100%;
		border-collapse: collapse;
		text-align: left;
	}

	.cv-table th,
	.cv-table td {
		padding: var(--space-3) var(--space-4);
		border-bottom: 1px solid var(--line);
		vertical-align: top;
	}

	.cv-table th {
		background: var(--surface-2);
		font-weight: 500;
	}

	.cv-table tr:last-child td {
		border-bottom: 0;
	}

	.col-period {
		white-space: nowrap;
		width: 11rem;
	}

	.duration-chip {
		display: inline-block;
		margin-top: 0.3rem;
		padding: 0.1rem 0.4rem;
		border: 1px solid var(--line-strong);
		border-radius: var(--radius);
		color: var(--ink-2);
		font-size: 0.6rem;
	}

	.col-studio {
		width: 13rem;
	}

	.studio-title {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		font-size: 1.1rem;
	}

	.role-badge {
		font-family: var(--font-mono);
		font-size: 0.72rem;
		text-transform: uppercase;
		letter-spacing: 0.06em;
		color: var(--accent);
		margin-bottom: 0.35rem;
	}

	.compact-desc {
		font-size: 0.9rem;
		line-height: 1.45;
		color: var(--ink-2);
		max-width: 52ch;
	}

	.compact-projects {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
	}

	.compact-prj-pill {
		display: inline-flex;
		align-items: center;
		gap: 0.3rem;
		padding: 0.25rem 0.55rem;
		border: 1px solid var(--line-strong);
		border-radius: var(--radius);
		background: var(--surface-2);
		font-family: var(--font-mono);
		font-size: 0.65rem;
		text-decoration: none;
		color: var(--ink-1);
		transition: border-color var(--motion-fast) var(--ease);
	}

	.compact-prj-pill:hover {
		border-color: var(--accent);
		color: var(--accent);
	}

	/* Detailed Showcase View */
	.chronology {
		align-items: start;
	}

	.timeline {
		display: none;
	}

	.stages {
		grid-column: 1 / -1;
		display: grid;
		gap: var(--space-5);
	}

	.stage {
		position: relative;
		padding: var(--space-4);
		background: var(--surface-1);
		border-top: 2px solid var(--studio-col, var(--accent));
	}

	.stage-head {
		display: grid;
		gap: var(--space-2);
		padding-bottom: var(--space-3);
		border-bottom: 1px solid var(--line);
	}

	.stage-topline {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-2);
	}

	.stage-badge {
		display: inline-flex;
		align-items: center;
		gap: 0.45rem;
		color: var(--ink-1);
	}

	.stage-period b {
		color: var(--ink-1);
		font-weight: 500;
	}

	.stage-title-row {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: var(--space-2) var(--space-4);
	}

	.stage-head h2 {
		font-size: clamp(2.1rem, 5.5vw, 4.2rem);
		font-weight: 600;
		letter-spacing: -0.055em;
		line-height: 0.95;
		margin: 0;
	}

	.stage-role {
		font-family: var(--font-mono);
		font-size: 0.78rem;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--accent);
		padding: 0.25rem 0.65rem;
		border: 1px solid var(--accent-line);
		border-radius: var(--radius);
		background: var(--accent-soft);
	}

	.blurb {
		margin: var(--space-4) 0;
		max-width: var(--measure);
		color: var(--ink-2);
		font-family: var(--font-serif);
		font-size: clamp(1rem, 1.45vw, 1.22rem);
		line-height: 1.5;
	}

	.selected-head {
		display: flex;
		justify-content: space-between;
		margin-bottom: var(--space-3);
		padding-top: var(--space-2);
		border-top: 1px solid var(--line);
	}

	.project-plates {
		list-style: none;
		display: grid;
		gap: var(--grid-gap);
	}

	.plate {
		display: flex;
		flex-direction: column;
		height: 100%;
		overflow: clip;
		text-decoration: none;
		color: inherit;
		background: var(--surface-2);
	}

	.media {
		position: relative;
		display: block;
		overflow: hidden;
		aspect-ratio: 16 / 8.5;
		border-bottom: 1px solid var(--line);
		background-color: var(--surface-3);
		background-image: linear-gradient(var(--line) 1px, transparent 1px),
			linear-gradient(90deg, var(--line) 1px, transparent 1px);
		background-size: 1.75rem 1.75rem;
	}

	.plate-idx {
		position: absolute;
		top: 0.6rem;
		left: 0.6rem;
		z-index: 2;
		padding: 0.15rem 0.45rem;
		background: var(--surface-glass);
		border: 1px solid var(--line-strong);
		border-radius: var(--radius);
		color: var(--ink-1);
		font-size: 0.62rem;
	}

	.plate img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		filter: saturate(0.78) contrast(1.06);
		transition:
			transform var(--motion-slow) var(--ease),
			filter var(--motion-medium) var(--ease);
	}

	.plate:hover img {
		transform: scale(1.04);
		filter: saturate(1.1) contrast(1.08);
	}

	.plate-body {
		display: flex;
		flex-direction: column;
		flex: 1;
		gap: var(--space-2);
		padding: var(--space-3) var(--space-4);
	}

	.plate-title-row {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: var(--space-2);
	}

	.plate-body strong {
		font-weight: 600;
		font-size: clamp(1.1rem, 1.6vw, 1.38rem);
		letter-spacing: -0.025em;
		line-height: 1.2;
	}

	.plate-arrow {
		font-family: var(--font-mono);
		color: var(--accent);
		transition: transform var(--motion-fast) var(--ease);
	}

	.plate:hover .plate-arrow {
		transform: translate(2px, -2px);
	}

	.desc {
		color: var(--ink-2);
		line-height: 1.48;
		font-size: 0.9rem;
		flex: 1;
	}

	.url {
		padding-top: var(--space-2);
		border-top: 1px solid var(--line);
		font-size: 0.64rem;
		color: var(--ink-3);
	}

	@media (min-width: 720px) {
		.spectrum-bar {
			display: flex;
		}

		.project-plates {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}

	@media (min-width: 1040px) {
		.timeline {
			display: block;
			grid-column: 1 / 4;
		}

		.timeline-sticky {
			position: sticky;
			top: calc(var(--nav-h) + var(--space-3));
			padding: var(--space-3);
			background: var(--surface-1);
		}

		.timeline-head {
			padding-bottom: var(--space-2);
			border-bottom: 1px solid var(--line);
			margin-bottom: var(--space-2);
		}

		.timeline ol {
			list-style: none;
			display: grid;
			gap: 0.25rem;
		}

		.timeline a {
			display: grid;
			grid-template-columns: 2.8rem 1fr auto;
			gap: var(--space-2);
			align-items: center;
			padding: 0.6rem 0.5rem;
			border-left: 2px solid var(--studio-col, var(--accent));
			background: var(--surface-2);
			text-decoration: none;
			transition:
				background-color var(--motion-fast) var(--ease),
				transform var(--motion-fast) var(--ease);
		}

		.timeline a:hover {
			background: color-mix(
				in srgb,
				var(--studio-col, var(--accent)) 14%,
				var(--surface-2)
			);
			transform: translateX(3px);
		}

		.tl-year {
			font-family: var(--font-mono);
			font-size: 0.66rem;
			color: var(--studio-col, var(--accent));
			font-weight: 600;
		}

		.tl-info {
			display: flex;
			flex-direction: column;
			min-width: 0;
		}

		.tl-info strong {
			font-size: 0.84rem;
			font-weight: 600;
			color: var(--ink-1);
			white-space: nowrap;
			overflow: hidden;
			text-overflow: ellipsis;
		}

		.tl-info small {
			font-family: var(--font-mono);
			font-size: 0.58rem;
			color: var(--ink-3);
			white-space: nowrap;
			overflow: hidden;
			text-overflow: ellipsis;
		}

		.tl-idx {
			font-family: var(--font-mono);
			font-size: 0.6rem;
			color: var(--ink-4);
		}

		.stages {
			grid-column: 4 / 13;
		}

		.stage {
			padding: var(--space-5);
		}
	}
</style>
