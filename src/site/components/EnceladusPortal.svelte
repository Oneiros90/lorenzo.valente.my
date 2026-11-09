<script lang="ts">
	import type { Attachment } from 'svelte/attachments';
	import type { SiteLocaleData } from '$lib/i18n';
	import { scrollScene } from '../lib/scroll';
	import SectionHead from './SectionHead.svelte';

	interface Props {
		strings: SiteLocaleData;
	}

	let { strings }: Props = $props();

	const orbitalCanvas: Attachment<HTMLCanvasElement> = (canvas) => {
		const ctx = canvas.getContext('2d');
		if (!ctx) return;

		let raf = 0;
		let visible = true;
		let pointerX = 0.5;
		let pointerY = 0.45;
		let smoothX = 0.5;
		let smoothY = 0.45;

		// Deterministic starfield
		const stars = Array.from({ length: 70 }, (_, i) => ({
			x: ((i * 73 + 19) % 100) / 100,
			y: ((i * 41 + 7) % 100) / 100,
			r: 0.6 + (i % 3) * 0.55,
			a: 0.2 + (i % 5) * 0.14
		}));

		function resize() {
			const rect = canvas.getBoundingClientRect();
			const dpr = Math.min(window.devicePixelRatio || 1, 2);
			canvas.width = Math.max(1, Math.round(rect.width * dpr));
			canvas.height = Math.max(1, Math.round(rect.height * dpr));
		}

		function onPointerMove(e: PointerEvent) {
			const rect = canvas.getBoundingClientRect();
			if (rect.width <= 0 || rect.height <= 0) return;
			pointerX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
			pointerY = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
		}

		function draw(now: number) {
			if (!visible || !ctx) return;
			const t = now * 0.001;
			const w = canvas.width;
			const h = canvas.height;
			const dpr = Math.min(window.devicePixelRatio || 1, 2);

			smoothX += (pointerX - smoothX) * 0.06;
			smoothY += (pointerY - smoothY) * 0.06;

			const style = getComputedStyle(document.documentElement);
			const accent = style.getPropertyValue('--accent').trim() || '#f59e0b';
			const accent2 = style.getPropertyValue('--accent-2').trim() || '#38bdf8';

			ctx.clearRect(0, 0, w, h);

			// Deep space radial backdrop
			const bgGrad = ctx.createRadialGradient(
				w * (0.62 + (smoothX - 0.5) * 0.08),
				h * (0.48 + (smoothY - 0.5) * 0.08),
				w * 0.04,
				w * 0.55,
				h * 0.5,
				Math.max(w, h) * 0.78
			);
			bgGrad.addColorStop(0, 'rgba(20, 26, 38, 0.95)');
			bgGrad.addColorStop(0.55, 'rgba(9, 11, 16, 0.98)');
			bgGrad.addColorStop(1, 'rgba(5, 6, 9, 1)');
			ctx.fillStyle = bgGrad;
			ctx.fillRect(0, 0, w, h);

			// Stars with subtle parallax
			for (const s of stars) {
				const sx = ((s.x * w + (smoothX - 0.5) * -18 * s.r) + w) % w;
				const sy = ((s.y * h + (smoothY - 0.5) * -12 * s.r) + h) % h;
				const twinkle = s.a * (0.7 + 0.3 * Math.sin(t * 1.8 + s.x * 20));
				ctx.fillStyle = `rgba(235, 240, 255, ${twinkle.toFixed(3)})`;
				ctx.beginPath();
				ctx.arc(sx, sy, s.r * dpr, 0, Math.PI * 2);
				ctx.fill();
			}

			// Saturn distant silhouette + rings on right-upper quadrant
			const satX = w * 0.76 + (smoothX - 0.5) * -28 * dpr;
			const satY = h * 0.34 + (smoothY - 0.5) * -18 * dpr;
			const satR = Math.min(w, h) * 0.16;
			const ringTilt = 0.28 + (smoothY - 0.5) * 0.12;

			ctx.save();
			ctx.translate(satX, satY);
			ctx.rotate(-0.22 + (smoothX - 0.5) * 0.08);

			// Ring bands
			const ringRadii = [1.45, 1.65, 1.88, 2.15, 2.38];
			for (let i = 0; i < ringRadii.length; i++) {
				ctx.beginPath();
				ctx.ellipse(0, 0, satR * ringRadii[i], satR * ringRadii[i] * ringTilt, 0, 0, Math.PI * 2);
				ctx.strokeStyle = i % 2 === 0 ? accent : 'rgba(220, 230, 245, 0.28)';
				ctx.globalAlpha = i === 2 ? 0.55 : 0.22;
				ctx.lineWidth = (i === 2 ? 2.2 : 1) * dpr;
				ctx.stroke();
			}

			// Saturn body
			ctx.globalAlpha = 1;
			const satGrad = ctx.createRadialGradient(-satR * 0.35, -satR * 0.3, satR * 0.1, 0, 0, satR);
			satGrad.addColorStop(0, 'rgba(245, 226, 196, 0.92)');
			satGrad.addColorStop(0.55, 'rgba(164, 142, 112, 0.72)');
			satGrad.addColorStop(1, 'rgba(12, 15, 22, 0.98)');
			ctx.fillStyle = satGrad;
			ctx.beginPath();
			ctx.arc(0, 0, satR, 0, Math.PI * 2);
			ctx.fill();
			ctx.restore();

			// Enceladus foreground wireframe + icy sphere on left-center
			const encX = w * 0.34 + (smoothX - 0.5) * 24 * dpr;
			const encY = h * 0.56 + (smoothY - 0.5) * 16 * dpr;
			const encR = Math.min(w, h) * 0.25;

			// Atmospheric / cryo glow
			const cryoGlow = ctx.createRadialGradient(encX, encY, encR * 0.7, encX, encY, encR * 1.65);
			cryoGlow.addColorStop(0, 'rgba(56, 189, 248, 0.22)');
			cryoGlow.addColorStop(0.5, 'rgba(245, 158, 11, 0.08)');
			cryoGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
			ctx.fillStyle = cryoGlow;
			ctx.beginPath();
			ctx.arc(encX, encY, encR * 1.65, 0, Math.PI * 2);
			ctx.fill();

			// South polar cryovolcanic plumes
			ctx.save();
			ctx.translate(encX, encY);
			for (let p = 0; p < 5; p++) {
				const angle = 1.15 + (p - 2) * 0.14;
				const plumeLen = encR * (1.25 + 0.25 * Math.sin(t * 2.4 + p));
				const gx = Math.cos(angle) * plumeLen;
				const gy = Math.sin(angle) * plumeLen;
				const pGrad = ctx.createLinearGradient(
					Math.cos(angle) * encR * 0.92,
					Math.sin(angle) * encR * 0.92,
					gx,
					gy
				);
				pGrad.addColorStop(0, 'rgba(186, 230, 253, 0.55)');
				pGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
				ctx.strokeStyle = pGrad;
				ctx.lineWidth = (3.5 - p * 0.4) * dpr;
				ctx.beginPath();
				ctx.moveTo(Math.cos(angle) * encR * 0.95, Math.sin(angle) * encR * 0.95);
				ctx.lineTo(gx, gy);
				ctx.stroke();
			}

			// Enceladus globe body
			const encGrad = ctx.createRadialGradient(-encR * 0.35, -encR * 0.35, encR * 0.08, 0, 0, encR);
			encGrad.addColorStop(0, 'rgba(240, 249, 255, 0.95)');
			encGrad.addColorStop(0.48, 'rgba(148, 184, 218, 0.78)');
			encGrad.addColorStop(0.85, 'rgba(30, 48, 72, 0.92)');
			encGrad.addColorStop(1, 'rgba(10, 15, 26, 0.98)');
			ctx.fillStyle = encGrad;
			ctx.beginPath();
			ctx.arc(0, 0, encR, 0, Math.PI * 2);
			ctx.fill();

			// Geodesic latitude/longitude telemetry overlay on Enceladus
			ctx.strokeStyle = accent2;
			ctx.globalAlpha = 0.28;
			ctx.lineWidth = 0.9 * dpr;
			for (let lat = -0.6; lat <= 0.6; lat += 0.4) {
				const ry = Math.sqrt(1 - lat * lat) * encR;
				ctx.beginPath();
				ctx.ellipse(0, lat * encR, ry, ry * 0.26, 0.18, 0, Math.PI * 2);
				ctx.stroke();
			}

			// Orbital station trajectory ring + target reticle
			const orbitAngle = t * 0.55;
			const stX = Math.cos(orbitAngle) * encR * 1.38;
			const stY = Math.sin(orbitAngle) * encR * 0.48;

			ctx.strokeStyle = accent;
			ctx.globalAlpha = 0.55;
			ctx.setLineDash([4 * dpr, 4 * dpr]);
			ctx.beginPath();
			ctx.ellipse(0, 0, encR * 1.38, encR * 0.48, -0.15, 0, Math.PI * 2);
			ctx.stroke();
			ctx.setLineDash([]);

			// Station target marker
			ctx.rotate(-0.15);
			ctx.globalAlpha = 0.95;
			ctx.fillStyle = accent;
			ctx.beginPath();
			ctx.arc(stX, stY, 3.5 * dpr, 0, Math.PI * 2);
			ctx.fill();

			ctx.strokeStyle = accent;
			ctx.lineWidth = 1.1 * dpr;
			ctx.strokeRect(stX - 9 * dpr, stY - 9 * dpr, 18 * dpr, 18 * dpr);

			ctx.font = `${9.5 * dpr}px monospace`;
			ctx.fillStyle = 'rgba(244, 239, 230, 0.85)';
			ctx.fillText('STN // ENCELADUS-01', stX + 14 * dpr, stY + 3 * dpr);
			ctx.restore();

			raf = requestAnimationFrame(draw);
		}

		resize();
		raf = requestAnimationFrame(draw);

		const ro = new ResizeObserver(resize);
		ro.observe(canvas);

		const io = new IntersectionObserver(
			(entries) => {
				const entry = entries[0];
				if (!entry) return;
				visible = entry.isIntersecting;
				if (visible) {
					cancelAnimationFrame(raf);
					raf = requestAnimationFrame(draw);
				}
			},
			{ threshold: 0.05 }
		);
		io.observe(canvas);

		canvas.addEventListener('pointermove', onPointerMove, { passive: true });

		return () => {
			cancelAnimationFrame(raf);
			ro.disconnect();
			io.disconnect();
			canvas.removeEventListener('pointermove', onPointerMove);
		};
	};
</script>

<section id="portal" class="section portal-section" {@attach scrollScene()}>
	<SectionHead index={strings.portal.index} kicker={strings.portal.kicker}>
		{#snippet right()}
			<span class="portal-badge meta" title={strings.portal.badge} aria-label={strings.portal.badge}>
				<span class="pulse" aria-hidden="true"></span>
				<svg class="portal-badge-icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
					<polygon points="12 2 2 7 12 12 22 7 12 2" />
					<polyline points="2 17 12 22 22 17" />
					<polyline points="2 12 12 17 22 12" />
				</svg>
				<span class="portal-badge-text">{strings.portal.badge}</span>
			</span>
		{/snippet}
	</SectionHead>

	<div class="portal-frame technical-frame">
		<canvas class="orbital-canvas" {@attach orbitalCanvas} aria-hidden="true"></canvas>

		<div class="portal-hud-top meta">
			<span>SYS // CASSINI-HUYGENS ORBITAL SECTOR</span>
			<span>SATURN VI · 238,000 KM · -198°C</span>
		</div>

		<div class="portal-content">
			<div class="portal-copy">
				<h2>{strings.portal.title}</h2>
				<p>{strings.portal.description}</p>

				<div class="spec-pills">
					{#each ['GLSL ES 3.00', 'SDF RAYMARCHING', 'ACES HDR TONEMAP', '60 FPS REAL-TIME'] as spec (spec)}
						<span class="spec-pill meta">{spec}</span>
					{/each}
				</div>
			</div>

			<div class="portal-action">
				<a class="launch-btn" href="/enceladus/">
					<span class="launch-label">{strings.portal.cta}</span>
					<span class="launch-icon" aria-hidden="true">↗</span>
				</a>
			</div>
		</div>
	</div>
</section>

<style>
	.portal-badge {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		min-height: 1.85rem;
		padding: 0.28rem 0.55rem;
		border: 1px solid var(--accent-line);
		border-radius: var(--radius);
		background: var(--accent-soft);
		color: var(--accent);
		white-space: nowrap;
		flex-shrink: 0;
	}

	.portal-badge-icon {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
	}

	.portal-badge-text {
		display: none;
	}

	.pulse {
		width: 6px;
		height: 6px;
		border-radius: 50%;
		background: var(--accent);
		box-shadow: 0 0 8px var(--accent);
		flex-shrink: 0;
	}

	@media (min-width: 640px) {
		.portal-badge {
			gap: 0.45rem;
			padding: 0.35rem 0.7rem;
		}

		.portal-badge-text {
			display: inline;
		}
	}

	.portal-frame {
		position: relative;
		display: grid;
		align-content: space-between;
		min-height: clamp(24rem, 52vh, 34rem);
		padding: var(--space-4);
		overflow: hidden;
		border-color: var(--accent-line);
		color: #f4efe6;
	}

	.orbital-canvas {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		z-index: 0;
		cursor: crosshair;
	}

	.portal-hud-top {
		position: relative;
		z-index: 2;
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: var(--space-2);
		padding-bottom: var(--space-3);
		border-bottom: 1px solid rgba(244, 239, 230, 0.16);
		color: rgba(244, 239, 230, 0.68);
		pointer-events: none;
	}

	.portal-content {
		position: relative;
		z-index: 2;
		display: grid;
		gap: var(--space-4);
		align-items: end;
		padding-top: var(--space-6);
		pointer-events: none;
	}

	.portal-copy {
		display: grid;
		gap: var(--space-3);
		max-width: 44rem;
		padding: var(--space-4);
		border: 1px solid rgba(244, 239, 230, 0.14);
		border-radius: var(--radius);
		background: rgba(8, 10, 15, 0.72);
		backdrop-filter: blur(12px);
	}

	h2 {
		font-size: clamp(1.75rem, 3.8vw, 3rem);
		font-weight: 600;
		letter-spacing: -0.045em;
		line-height: 1.02;
		color: #f4efe6;
	}

	p {
		font-family: var(--font-serif);
		font-size: clamp(0.95rem, 1.2vw, 1.08rem);
		line-height: 1.55;
		color: rgba(244, 239, 230, 0.82);
	}

	.spec-pills {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
		padding-top: var(--space-1);
	}

	.spec-pill {
		padding: 0.22rem 0.55rem;
		border: 1px solid rgba(244, 239, 230, 0.2);
		border-radius: var(--radius);
		background: rgba(255, 255, 255, 0.05);
		font-size: 0.62rem;
		color: var(--accent);
	}

	.portal-action {
		pointer-events: auto;
	}

	.launch-btn {
		display: inline-flex;
		align-items: center;
		gap: var(--space-3);
		min-height: 3.4rem;
		padding: 0.85rem 1.45rem;
		border: 1px solid var(--accent);
		border-radius: var(--radius);
		background: var(--accent);
		color: #08090c;
		font-family: var(--font-mono);
		font-size: 0.76rem;
		font-weight: 600;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		text-decoration: none;
		box-shadow: 0 0 32px -4px var(--accent-glow);
		transition:
			transform var(--motion-fast) var(--ease),
			box-shadow var(--motion-fast) var(--ease),
			filter var(--motion-fast) var(--ease);
	}

	.launch-btn:hover {
		transform: translateY(-2px);
		filter: brightness(1.08);
		box-shadow: 0 0 42px 0 var(--accent-glow);
	}

	.launch-icon {
		font-size: 1rem;
	}

	@media (min-width: 960px) {
		.portal-frame {
			padding: var(--space-5);
		}

		.portal-content {
			grid-template-columns: 1fr auto;
		}
	}
</style>
