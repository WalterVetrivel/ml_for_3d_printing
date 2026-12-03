import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
	await page.goto('models/');
	// The interactive parts work once the page has hydrated.
	await page.waitForLoadState('networkidle');
});

test.describe('Fit the line', () => {
	test('the sliders change the error and the model finds a better line', async ({ page }) => {
		const section = page.locator('#regression');
		const score = section.getByText(/Average miss \(MAE\)/);
		const before = await score.textContent();
		await section.getByRole('slider', { name: /Slope/ }).fill('0.3');
		await expect(score).not.toHaveText(before ?? '');

		await page.emulateMedia({ reducedMotion: 'reduce' });
		await section.getByRole('button', { name: 'Let the model fit' }).click();
		await expect(section.locator('p[role="status"]')).toContainText("The model's line");
		await expect(section.getByText('(the best possible is')).toHaveCount(0);
	});

	test('the prediction follows the infill slider', async ({ page }) => {
		const section = page.locator('#regression');
		const answer = section.getByText(/Predicted strength at/);
		await expect(answer).toContainText('60 %');
		await section.getByRole('slider', { name: /Predict for an infill/ }).focus();
		await page.keyboard.press('ArrowRight');
		await expect(answer).toContainText('65 %');
	});
});

test.describe('Classify a print', () => {
	test('sliders place a print and the threshold changes the matrix', async ({ page }) => {
		const section = page.locator('#classification');
		const answer = section.getByText(/A print at/);
		await expect(answer).toContainText('likely to fail');

		await section.getByRole('slider', { name: 'Print speed' }).fill('40');
		await expect(answer).toContainText('likely to pass');

		const recall = section.locator('.tile', { hasText: 'Recall' }).first();
		const before = await recall.textContent();
		await section.getByRole('slider', { name: 'Threshold' }).fill('0.2');
		await expect(recall).not.toHaveText(before ?? '');
	});

	test('tapping the chart places a print', async ({ page }) => {
		const section = page.locator('#classification');
		const svg = section.locator('figure svg[role="img"]').first();
		await svg.scrollIntoViewIfNeeded();
		const box = await svg.boundingBox();
		if (!box) throw new Error('chart not visible');
		// Bottom left of the plot: slow and cool.
		await page.mouse.click(box.x + box.width * 0.2, box.y + box.height * 0.75);
		await expect(section.getByText(/A print at/)).toContainText('likely to pass');
	});
});

test.describe('K-means stepper', () => {
	test('steps until it settles, and k changes the groups', async ({ page }) => {
		const section = page.locator('#clustering');
		const status = section.locator('p[role="status"]');
		await expect(status).toContainText('3 centres placed');
		await section.getByRole('button', { name: 'Step', exact: true }).click();
		await expect(status).toContainText('Step 1');
		await page.emulateMedia({ reducedMotion: 'reduce' });
		await section.getByRole('button', { name: 'Run to the end' }).click();
		await expect(status).toContainText('Settled');
		await expect(status).toContainText('Fine detail');

		await section.getByRole('slider', { name: /Number of groups/ }).fill('4');
		await expect(status).toContainText('4 centres placed');
	});
});

test.describe('Anomaly slider', () => {
	test('higher sensitivity flags more readings', async ({ page }) => {
		const section = page.locator('#anomaly-detection');
		const text = section.getByText(/readings flagged/);
		const count = async () => Number((await text.textContent())?.match(/(\d+) of 2160/)?.[1]);
		const before = await count();
		await section.getByRole('slider', { name: 'Sensitivity' }).fill('6');
		await expect.poll(count).toBeGreaterThan(before);
		await expect(text).toContainText('thermal runaway');
	});
});

test.describe('Underfitting and overfitting', () => {
	test('the flexibility slider moves from underfitting to overfitting', async ({ page }) => {
		const section = page.locator('#fitting');
		const slider = section.getByRole('slider', { name: /Model flexibility/ });
		await expect(section.getByText('Underfitting.', { exact: true })).toBeVisible();
		await slider.fill('4');
		await expect(section.getByText('Good fit.', { exact: true })).toBeVisible();
		await slider.fill('12');
		await expect(section.getByText('Overfitting.', { exact: true })).toBeVisible();
	});
});

test('each algorithm card opens a modal that explains it', async ({ page }) => {
	const section = page.locator('#algorithms');
	await expect(section.getByRole('button', { name: /^How .* works$/ })).toHaveCount(8);
	await section.getByRole('button', { name: 'How K-means works' }).click();
	const dialog = page.getByRole('dialog', { name: 'How k-means works' });
	await expect(dialog).toBeVisible();
	await expect(dialog.getByRole('img')).toHaveAccessibleName(/three groups of points/i);
	await expect(dialog.getByRole('listitem')).toHaveCount(4);
	await page.keyboard.press('Escape');
	await expect(dialog).toBeHidden();
});
