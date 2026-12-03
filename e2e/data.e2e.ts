import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
	await page.goto('data/');
	// The interactive parts work once the page has hydrated.
	await page.waitForLoadState('networkidle');
});

test.describe('Clean the print log', () => {
	test('each step fixes one problem and Start again restores the log', async ({ page }) => {
		const section = page.locator('#cleaning');
		const rows = section.locator('tbody tr');
		const status = section.getByRole('status');
		await expect(rows).toHaveCount(12);

		await section.getByRole('button', { name: /Remove empty rows/ }).click();
		await expect(rows).toHaveCount(11);
		await expect(status).toContainText('Removed 1 empty row');

		await section.getByRole('button', { name: /Remove repeats/ }).click();
		await expect(rows).toHaveCount(9);

		await section.getByRole('button', { name: /Fix units/ }).click();
		await expect(section.getByRole('cell', { name: '229', exact: true })).toBeVisible();
		await expect(section.getByRole('cell', { name: '444', exact: true })).toHaveCount(0);

		const impossible = section.getByRole('button', { name: /Remove impossible values/ });
		await impossible.click();
		await expect(rows).toHaveCount(8);
		await expect(status).toContainText('8 rows left');
		// Focus stays on the button just pressed.
		await expect(impossible).toBeFocused();
		await expect(impossible).toHaveAttribute('aria-disabled', 'true');

		await section.getByRole('button', { name: 'Start again' }).click();
		await expect(rows).toHaveCount(12);
	});

	test('with reduced motion the change is immediate', async ({ page }) => {
		await page.emulateMedia({ reducedMotion: 'reduce' });
		const section = page.locator('#cleaning');
		await section.getByRole('button', { name: /Remove repeats/ }).click();
		await expect(section.locator('tbody tr')).toHaveCount(10);
	});
});

test.describe('Feature and label picker', () => {
	test('changing the label changes the task type', async ({ page }) => {
		const section = page.locator('#features-labels');
		const verdict = section.getByRole('status').first();
		await expect(verdict).toContainText('Regression');

		// Price: label → not used, so there is no label left.
		await section.getByRole('button', { name: /Price/ }).click();
		await expect(verdict).toContainText('Clustering');
	});

	test('the prints table can become a classification task', async ({ page }) => {
		const section = page.locator('#features-labels');
		await section.getByRole('tab', { name: '3D prints' }).click();
		const panel = section.getByRole('tabpanel', { name: '3D prints' });
		const result = panel.getByRole('button', { name: /Result/ });
		// Not used → feature → label.
		await result.click();
		await result.click();
		await expect(result).toContainText('Label');
		await expect(panel.getByRole('status')).toContainText('Classification');
		// Strength was the label; it is now not used.
		await expect(panel.getByRole('button', { name: /Strength/ })).toContainText('Not used');
	});
});

test.describe('Survivor plane', () => {
	test('the three steps show one below the other, each with its picture', async ({ page }) => {
		const section = page.locator('#bias');
		const pictures = section.locator('svg.plane');
		await expect(pictures).toHaveCount(3);
		await expect(pictures.first()).toHaveAttribute('aria-label', /Dots for bullet holes/);
		await expect(pictures.nth(2)).toHaveAttribute('aria-label', /engines and the cockpit circled/);
		await expect(section.getByRole('heading', { name: '3. The insight' })).toBeVisible();
	});
});

test.describe('Split grid', () => {
	test('the slider changes the counts and Shuffle re-deals', async ({ page }) => {
		const section = page.locator('#splitting');
		await expect(section.getByText('Test set: 20 prints')).toBeVisible();
		await expect(section.locator('.square.test')).toHaveCount(20);

		const slider = section.getByRole('slider', { name: /Test share/ });
		await slider.focus();
		await page.keyboard.press('ArrowRight');
		await page.keyboard.press('ArrowRight');
		await expect(section.getByText('Test set: 30 prints')).toBeVisible();
		await expect(section.locator('.square.test')).toHaveCount(30);

		const before = await section
			.locator('.square')
			.evaluateAll((els) => els.map((e) => e.classList.contains('test')));
		await section.getByRole('button', { name: 'Shuffle' }).click();
		await expect(section.getByRole('status').filter({ hasText: 'training and' })).toContainText(
			'Shuffled'
		);
		const after = await section
			.locator('.square')
			.evaluateAll((els) => els.map((e) => e.classList.contains('test')));
		expect(after).not.toEqual(before);
		await expect(section.locator('.square.test')).toHaveCount(30);
	});
});
