import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
	await page.goto('what-is-ml/');
	// The interactive parts work once the page has hydrated.
	await page.waitForLoadState('networkidle');
});

test.describe('AI rings', () => {
	test('machine learning is chosen at first, and a tap or click changes it', async ({ page }) => {
		const rings = page.getByRole('group', { name: 'AI, machine learning and deep learning' });
		const ml = rings.getByRole('button', { name: 'Machine learning' });
		await expect(ml).toHaveAttribute('aria-pressed', 'true');
		const dl = rings.getByRole('button', { name: 'Deep learning' });
		await dl.click();
		await expect(dl).toHaveAttribute('aria-pressed', 'true');
		await expect(page.locator('#what-is-ml h3')).toHaveText('Deep learning');
	});

	test('keyboard focus shows a ring', async ({ page, isMobile }) => {
		test.skip(isMobile, 'Keyboard test runs on desktop.');
		await page
			.getByRole('group', { name: 'AI, machine learning and deep learning' })
			.getByRole('button', { name: 'Artificial intelligence' })
			.focus();
		await expect(page.locator('#what-is-ml h3')).toHaveText('Artificial intelligence');
	});
});

test.describe('Program and ML comparison', () => {
	test('switching views and playing the steps', async ({ page }) => {
		const section = page.locator('#ml-vs-programming');
		await section.getByRole('radio', { name: 'Machine learning' }).check();
		await expect(section.getByText('Thousands of past emails.')).toBeVisible();
		await section.getByRole('button', { name: 'Play the steps' }).click();
		await expect(section.getByRole('button', { name: 'Play again' })).toBeVisible({
			timeout: 8000
		});
		await expect(section.locator('[aria-live="polite"]')).toContainText('Model');
	});

	test('with reduced motion all steps show at once', async ({ page }) => {
		await page.emulateMedia({ reducedMotion: 'reduce' });
		const section = page.locator('#ml-vs-programming');
		await section.getByRole('button', { name: 'Play the steps' }).click();
		await expect(section.getByRole('button', { name: 'Play again' })).toBeVisible();
		await expect(section.locator('[aria-live="polite"]')).toContainText('Answer');
	});
});

test.describe('Workflow loop', () => {
	test('wide screens: click, arrow keys and Escape', async ({ page, isMobile }) => {
		test.skip(isMobile, 'Phones get the accordion.');
		const loop = page.getByRole('group', { name: /Steps of an ML project/ });
		const first = loop.getByRole('button', { name: /Define the problem/ });
		await first.click();
		await expect(first).toHaveAttribute('aria-pressed', 'true');
		await expect(page.locator('#workflow h3')).toHaveText('1. Define the problem');

		await page.keyboard.press('ArrowLeft');
		const last = loop.getByRole('button', { name: /Deploy and monitor/ });
		await expect(last).toBeFocused();
		await page.keyboard.press('Enter');
		await expect(page.locator('#workflow h3')).toHaveText('8. Deploy and monitor');

		await page.keyboard.press('Escape');
		await expect(page.getByText('Choose a step to see what happens in it.')).toBeVisible();
	});

	test('the More button opens a dialog', async ({ page, isMobile }) => {
		test.skip(isMobile, 'Phones get the accordion.');
		await page.getByRole('button', { name: /Evaluate/ }).click();
		await page.getByRole('button', { name: /More about this step/ }).click();
		await expect(page.getByRole('dialog', { name: 'Evaluate' })).toBeVisible();
	});

	test('phones: an accordion with one step open at a time', async ({ page, isMobile }) => {
		test.skip(!isMobile, 'Desktop gets the loop.');
		const section = page.locator('#workflow');
		await section.locator('summary', { hasText: 'Collect data' }).tap();
		await section.locator('summary', { hasText: 'Clean data' }).tap();
		await expect(section.locator('details[open]')).toHaveCount(1);
		await expect(section.locator('details[open] summary')).toContainText('Clean data');
	});
});

test.describe('Applications', () => {
	test('filters show one type and announce the count', async ({ page }) => {
		const section = page.locator('#applications');
		const status = section.getByRole('status');
		await expect(status).toHaveText('Showing all 12 examples.');
		const regression = section.getByRole('button', { name: 'Regression', exact: true });
		await regression.click();
		await expect(regression).toHaveAttribute('aria-pressed', 'true');
		await expect(status).toHaveText('Showing 4 of 12 examples: Regression.');
		await expect(section.locator('li.card')).toHaveCount(4);
		await section.getByRole('button', { name: 'All', exact: true }).click();
		await expect(section.locator('li.card')).toHaveCount(12);
	});
});

test.describe('Quiz', () => {
	test('answers count towards the score and can be cleared', async ({ page }) => {
		const quiz = page.locator('#quiz');
		await quiz.getByRole('radio', { name: /Deep learning is part of ML/ }).check();
		await quiz.getByRole('button', { name: 'Check answer' }).first().click();
		await expect(quiz.getByText('1 right so far, 1 of 5 answered.')).toBeVisible();
		await quiz.getByRole('button', { name: 'Start the quiz again' }).click();
		await expect(quiz.getByText('Answer the questions above to see your score.')).toBeVisible();
	});
});

test.describe('Home', () => {
	test('learning paths link to the pages in order', async ({ page }) => {
		await page.goto('');
		const paths = page.getByRole('list').filter({ hasText: 'About 10 minutes' });
		await expect(paths.getByRole('link')).toHaveText([
			'1. What is ML',
			'2. Data for ML',
			'3. Training ML models'
		]);
		await page.getByRole('link', { name: 'Start learning' }).click();
		await expect(page).toHaveURL(/what-is-ml\/$/);
	});
});
