<script lang="ts">
	import logoPng from '#lib/assets/images/kiot-logo.png';
	import logoWebp from '#lib/assets/images/kiot-logo.webp';
	import { pageHref } from '#lib/paths.ts';
	import { siteName } from '#lib/content/pages.ts';
	import ExternalLink from '#lib/components/ui/ExternalLink.svelte';
	import { COLLEGE, DEPARTMENT } from '#lib/content/resources.ts';

	const year = 2026;
</script>

<footer class="site-footer">
	<div class="inner">
		<div class="fdp">
			<p>
				Made for the Faculty Development Programme on
				<strong class="fdp-title">3D Printing and Additive Manufacturing with Data Science</strong>.
			</p>
			<p>
				Organised by the
				<ExternalLink href={DEPARTMENT}>
					Department of Computer Science and Engineering
				</ExternalLink>.
			</p>
		</div>
		<div class="institute">
			<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- a link to another site -->
			<a class="logo-link" href={COLLEGE} target="_blank" rel="noopener noreferrer">
				<picture>
					<source srcset={logoWebp} type="image/webp" />
					<img
						src={logoPng}
						alt="Knowledge Institute of Technology, Salem (opens the college website in a new tab)"
						width="352"
						height="64"
						loading="lazy"
						decoding="async"
					/>
				</picture>
			</a>
		</div>
		<div class="meta">
			<p>All data on this site is simulated for teaching.</p>
			<ul class="links">
				<li>
					<a href="https://github.com/WalterVetrivel/ml_for_3d_printing" rel="noopener noreferrer">
						Source code on GitHub
					</a>
				</li>
				<li>
					<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- pageHref() calls resolve() -->
					<a href={pageHref('about/')}>About this site</a>
				</li>
			</ul>
			<p class="small">© {year} Walter Vetrivel S · {siteName} · MIT licence</p>
		</div>
	</div>
</footer>

<style>
	.site-footer {
		margin-block-start: var(--space-8);
		border-block-start: 1px solid var(--line);
		background: light-dark(rgb(255 255 255 / 0.5), rgb(8 9 12 / 0.5));
	}
	/* Three columns on wide screens: the FDP, the college logo in the centre, then the links. */
	.inner {
		display: grid;
		gap: var(--space-5) var(--space-6);
		justify-items: center;
		max-inline-size: 80rem;
		margin-inline: auto;
		padding: var(--space-6) var(--space-4) var(--space-7);
		font-size: var(--step--1);
		color: var(--muted);
		text-align: center;
	}
	@media (width >= 64rem) {
		.inner {
			grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
			align-items: center;
			text-align: start;
		}
		.fdp {
			justify-self: start;
		}
		.meta {
			justify-self: end;
			text-align: end;
		}
		.links {
			justify-content: end;
		}
	}
	.fdp {
		display: grid;
		gap: var(--space-2);
		max-inline-size: 26rem;
	}
	.fdp p {
		margin: 0;
	}
	/* The magenta from the home page heading. */
	.fdp-title {
		color: light-dark(#b0127a, #ff7ad1);
	}
	/* On narrow screens the logo comes first. */
	.institute {
		display: grid;
		justify-items: center;
		order: -1;
	}
	@media (width >= 64rem) {
		.institute {
			order: 0;
		}
	}
	/* The logo has dark text, so it always sits on a white panel. */
	.logo-link {
		inline-size: fit-content;
		border-radius: var(--radius);
	}
	.logo-link:hover picture {
		border-color: var(--primary);
	}
	picture {
		display: block;
		inline-size: fit-content;
		padding: var(--space-2) var(--space-3);
		border-radius: var(--radius);
		background: #fff;
		border: 1px solid var(--line);
	}
	img {
		display: block;
		inline-size: 20rem;
		max-inline-size: 100%;
		block-size: auto;
	}
	.meta {
		display: grid;
		gap: var(--space-2);
	}
	.meta p {
		margin: 0;
	}
	.links {
		display: flex;
		justify-content: center;
		flex-wrap: wrap;
		gap: var(--space-2) var(--space-4);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.links a {
		display: inline-block;
		padding-block: var(--space-1);
		font-weight: 600;
	}
	.small {
		font-size: 0.8125rem;
	}
</style>
