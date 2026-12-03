<script lang="ts">
	import Brain from '@lucide/svelte/icons/brain';
	import Database from '@lucide/svelte/icons/database';
	import ChartSpline from '@lucide/svelte/icons/chart-spline';
	import FolderOpen from '@lucide/svelte/icons/folder-open';
	import User from '@lucide/svelte/icons/user';
	import Clock from '@lucide/svelte/icons/clock';
	import ArrowRight from '@lucide/svelte/icons/arrow-right';
	import FlaskConical from '@lucide/svelte/icons/flask-conical';
	import Page from '#lib/components/shell/Page.svelte';
	import GlassCard from '#lib/components/ui/GlassCard.svelte';
	import LinkButton from '#lib/components/ui/LinkButton.svelte';
	import XYChart from '#lib/components/charts/XYChart.svelte';
	import PrinterIllustration from '#lib/components/illustrations/PrinterIllustration.svelte';
	import { pages } from '#lib/content/pages.ts';
	import { pageHref } from '#lib/paths.ts';

	const [home, whatIsMl, data, models, playground, resources, about] = pages;

	const paths = [
		{
			link: whatIsMl,
			icon: Brain,
			tone: 'sky' as const,
			text: 'What machine learning is, how it differs from normal programming, and where it is used.'
		},
		{
			link: data,
			icon: Database,
			tone: 'green' as const,
			text: 'Why data matters, how to clean it, and how to split it for training and testing.'
		},
		{
			link: models,
			icon: ChartSpline,
			tone: 'orange' as const,
			text: 'How models learn to predict numbers and categories, and how to tell if they are good.'
		}
	];

	// The first 30 rows of the simulated print log (data/prints.csv).
	const preview = [
		[80, 44.3],
		[50, 37.2],
		[90, 39.5],
		[70, 18.6],
		[65, 36.2],
		[85, 44.7],
		[50, 35],
		[70, 42.8],
		[30, 21.8],
		[60, 34.5],
		[45, 31.8],
		[80, 40],
		[15, 24.5],
		[15, 26.5],
		[50, 35.3],
		[70, 41.4],
		[75, 34.7],
		[45, 21.3],
		[65, 39],
		[55, 40.2],
		[90, 40.6],
		[65, 35.9],
		[45, 33.3],
		[90, 40.3],
		[15, 29.2],
		[90, 52],
		[20, 28.9],
		[30, 26.6],
		[75, 38.8],
		[70, 37]
	].map(([x, y]) => ({ x, y }));
</script>

<Page link={home} heading="Machine learning for 3D printing">
	{#snippet lead()}
		<div class="hero">
			<div class="hero-text">
				<p>
					Learn the basics of machine learning with short explanations, examples you can try, and
					data from 3D printing. You do not need to know how to code.
				</p>
				<div class="cluster">
					<LinkButton href={pageHref(whatIsMl.path)} icon={ArrowRight}>Start learning</LinkButton>
					<LinkButton href={pageHref(playground.path)} variant="secondary" icon={FlaskConical}>
						Go to the playground
					</LinkButton>
				</div>
			</div>
			<div class="hero-art">
				<PrinterIllustration />
			</div>
		</div>
	{/snippet}

	<section class="home-section" aria-labelledby="paths-title">
		<h2 id="paths-title">Learn step by step</h2>
		<ol class="paths grid-auto">
			{#each paths as path, i (path.link.path)}
				<li>
					<GlassCard
						title="{i + 1}. {path.link.title}"
						href={pageHref(path.link.path)}
						icon={path.icon}
						iconTone={path.tone}
					>
						<p>{path.text}</p>
						{#snippet footer()}
							<p class="time"><Clock aria-hidden="true" size={16} /> About 10 minutes</p>
						{/snippet}
					</GlassCard>
				</li>
			{/each}
		</ol>
	</section>

	<section class="home-section" aria-labelledby="playground-title">
		<div class="playground glass">
			<div class="playground-text">
				<h2 id="playground-title">Try it in the playground</h2>
				<p>
					Train small models on a simulated 3D printing dataset, right in your browser. Change the
					settings and see how the predictions change.
				</p>
				<div>
					<LinkButton href={pageHref(playground.path)} icon={FlaskConical}>
						Open the playground
					</LinkButton>
				</div>
			</div>
			<div class="playground-chart">
				<XYChart
					title="Infill and strength in 30 test prints"
					summary="Parts with more infill are usually stronger, but the points are spread out."
					xLabel="Infill (%)"
					yLabel="Strength (MPa)"
					series={[{ name: 'Test prints', points: preview }]}
					decimals={1}
				/>
			</div>
		</div>
	</section>

	<section class="home-section" aria-labelledby="more-title">
		<h2 id="more-title">More on this site</h2>
		<div class="grid-auto">
			<GlassCard
				title={resources.title}
				href={pageHref(resources.path)}
				icon={FolderOpen}
				iconTone="sky"
			>
				<p>The lab notebooks, the slides, a glossary and further reading.</p>
			</GlassCard>
			<GlassCard title={about.title} href={pageHref(about.path)} icon={User} iconTone="purple">
				<p>Who made this site, and how and why it was built.</p>
			</GlassCard>
		</div>
	</section>
</Page>

<style>
	:global(.lead:has(> .hero)) {
		max-inline-size: none;
	}
	.hero {
		display: grid;
		gap: var(--space-5);
		align-items: center;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 22rem), 1fr));
	}
	.hero-text {
		display: grid;
		gap: var(--space-4);
		max-inline-size: 36rem;
	}
	.hero-art {
		max-inline-size: 20rem;
		justify-self: center;
		inline-size: 100%;
	}
	.home-section {
		display: grid;
		gap: var(--space-4);
	}
	.paths {
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 13rem), 1fr));
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.paths > li {
		display: grid;
	}
	.time {
		display: inline-flex;
		align-items: center;
		gap: var(--space-2);
		color: var(--muted);
		font-size: var(--step--1);
	}
	.playground {
		display: grid;
		gap: var(--space-5);
		align-items: center;
		padding: var(--space-5);
	}
	@media (width >= 60rem) {
		.playground {
			grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
		}
	}
	.playground-text {
		display: grid;
		gap: var(--space-3);
	}
</style>
