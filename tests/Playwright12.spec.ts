import { test, expect } from '@playwright/test';

const testData = {
	baseUrl: 'https://blazedemo.com/',
	expected: {
		homeTitle: /BlazeDemo/i,
		reserveTitle: /BlazeDemo - reserve/i,
		purchaseHeading: /Your flight from .* to .* has been reserved\./i,
		confirmationHeading: /Thank you for your purchase today!/i,
		status: /PendingCapture/i,
		amount: /USD/i,
		maskedCard: /[x*]+\d{4}/i,
		fromOptionsCount: 7,
		toOptionsCount: 7,
		bookingId: /\S+/
	},
	route: {
		defaultFrom: 'Paris',
		defaultTo: 'Buenos Aires',
		from: 'Boston',
		to: 'London'
	},
	passenger: {
		name: 'John Doe',
		address: '123 Main Street',
		city: 'Boston',
		state: 'MA',
		zipCode: '02110'
	},
	payment: {
		cardNumber: '4111111111111111',
		cardMonth: '12',
		cardYear: '2030',
		nameOnCard: 'John Doe',
		rememberMe: true
	}
};

test('Search flights from Boston to London on BlazeDemo', async ({ page }) => {
	await page.goto(testData.baseUrl, { waitUntil: 'domcontentloaded' });

	await expect(page).toHaveTitle(testData.expected.homeTitle);

	const fromCity = page.locator('select[name="fromPort"]');
	const toCity = page.locator('select[name="toPort"]');
	const fromCityOptions = page.locator('select[name="fromPort"] option');
	const toCityOptions = page.locator('select[name="toPort"] option');

	await expect(fromCity).toBeVisible();
	await expect(toCity).toBeVisible();
	await expect(fromCityOptions).toHaveCount(testData.expected.fromOptionsCount);
	await expect(toCityOptions).toHaveCount(testData.expected.toOptionsCount);

	await expect(fromCity).toHaveValue(testData.route.defaultFrom);
	await expect(toCity).toHaveValue(testData.route.defaultTo);

	await fromCity.selectOption({ label: testData.route.from });
	await toCity.selectOption({ label: testData.route.to });

	await page.getByRole('button', { name: 'Find Flights' }).click();

	await expect(page).toHaveURL(/reserve\.php/);
	await expect(page).toHaveTitle(testData.expected.reserveTitle);
	await expect(page.getByRole('heading', { name: new RegExp(`Flights from ${testData.route.from} to ${testData.route.to}`, 'i') })).toBeVisible();

	const flightRows = page.locator('table.table tbody tr');
	await expect(flightRows.first()).toBeVisible();

	await flightRows.first().getByRole('button', { name: 'Choose This Flight' }).click();

	await expect(page).toHaveURL(/purchase\.php/);
	await expect(page.getByRole('heading', { name: testData.expected.purchaseHeading })).toBeVisible();

	await page.locator('#inputName').fill(testData.passenger.name);
	await page.locator('#address').fill(testData.passenger.address);
	await page.locator('#city').fill(testData.passenger.city);
	await page.locator('#state').fill(testData.passenger.state);
	await page.locator('#zipCode').fill(testData.passenger.zipCode);
	await page.locator('#creditCardNumber').fill(testData.payment.cardNumber);
	await page.locator('#creditCardMonth').fill(testData.payment.cardMonth);
	await page.locator('#creditCardYear').fill(testData.payment.cardYear);
	await page.locator('#nameOnCard').fill(testData.payment.nameOnCard);
	if (testData.payment.rememberMe) {
		await page.locator('#rememberMe').check();
	}

	await page.getByRole('button', { name: 'Purchase Flight' }).click();

	await expect(page).toHaveURL(/confirmation\.php/);
	await expect(page.getByRole('heading', { name: testData.expected.confirmationHeading })).toBeVisible();
	await expect(page.locator('td:has-text("Id") + td')).toHaveText(testData.expected.bookingId);
	await expect(page.locator('td:has-text("Status") + td')).toHaveText(testData.expected.status);
	await expect(page.locator('td:has-text("Amount") + td')).toHaveText(testData.expected.amount);
	await expect(page.locator('td:has-text("Card Number") + td')).toHaveText(testData.expected.maskedCard);
});
