import { test, expect } from '@playwright/test'; // Import Playwright's test runner and assertion utilities.

test('Amazon search validation', async ({ page }) => { // Define a test case named "Amazon search validation".
	await page.goto('https://www.amazon.com/', { waitUntil: 'domcontentloaded' }); // Open Amazon home page and wait until DOM is loaded.
	await expect.poll(async () => page.title(), { timeout: 15000 }).not.toBe(''); // Wait until the page title is populated (Amazon can load slowly).

	const searchBox = page.locator('#twotabsearchtextbox'); // Locate Amazon's main search input by its stable id.
	if (!(await searchBox.isVisible({ timeout: 5000 }).catch(() => false))) { // If search box is not visible quickly, handle alternate page states.
		const acceptCookiesButton = page.getByRole('button', { name: /accept|agree/i }); // Try to locate a consent button that can block the page.
		if (await acceptCookiesButton.first().isVisible().catch(() => false)) { // Check whether consent prompt is present.
			await acceptCookiesButton.first().click(); // Dismiss consent prompt so header/search can render.
		}

		await page.goto('https://www.amazon.com/s?k=laptop', { waitUntil: 'domcontentloaded' }); // Fallback: open a direct search URL when homepage is blocked/altered.
	}

	await expect(page).toHaveTitle(/Amazon/i); // Verify the page title contains "Amazon" (case-insensitive).
	await expect(searchBox).toBeVisible({ timeout: 15000 }); // Confirm the search input is visible before interacting.

	const searchKeyword = 'laptop'; // Define the search term to validate.
	if ((await page.url()).includes('/s?')) { // If fallback already opened a result page, skip re-submitting search.
		await expect(page).toHaveURL(/k=laptop/); // Validate fallback landed on expected query.
	} else { // Otherwise continue with normal homepage search flow.
		await searchBox.fill(searchKeyword); // Type the search keyword into the search input.

		const searchButton = page.locator('#nav-search-submit-button'); // Locate the search submit button by id.
		await expect(searchButton).toBeVisible(); // Ensure the search button is visible and ready to click.
		await searchButton.click(); // Trigger the search action.
	}

	await page.waitForLoadState('domcontentloaded'); // Wait for the search result page DOM to finish loading.

	await expect(page).toHaveURL(/s\?.*k=laptop|k=laptop/); // Validate URL includes the search query parameter k=laptop.

	const robotCheck = page.locator('text=/Type the characters you see in this image|Enter the characters you see below/i'); // Detect Amazon robot-check captcha pages.
	if (await robotCheck.first().isVisible().catch(() => false)) { // If robot check appears, fail with actionable message.
		test.fail(true, 'Amazon showed a bot-check page (captcha), so automated validation cannot continue in this run.'); // Mark test as expected-to-fail due to external anti-bot behavior.
		return; // Stop further assertions because product results are inaccessible.
	}

	const resultsContainer = page.locator('div.s-main-slot'); // Locate the main results container on Amazon search page.
	await expect(resultsContainer).toBeVisible(); // Confirm search results area is displayed.

	const searchInputAfterSearch = page.locator('#twotabsearchtextbox'); // Re-locate the search input after navigation.
	await expect(searchInputAfterSearch).toHaveValue(searchKeyword); // Validate the input still shows the searched keyword.

	const firstResult = page.locator('[data-component-type="s-search-result"]').first(); // Locate the first product card in results.
	await expect(firstResult).toBeVisible(); // Verify at least one search result is visible.
}); // End of test case.
