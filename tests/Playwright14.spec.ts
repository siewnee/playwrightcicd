//recorded using codegen//

// Using POM

import { test, expect } from '@playwright/test';
import HomepagePOM from '../pages/BlazeDemoHomepagePOM';
import ResultpagePOM from '../pages/BlazeDemoResultpagePOM';
import PurchasepagePOM from '../pages/BlazeDemoPurchasepagePOM';
import ConfirmationpagePOM from '../pages/BlazeDemoConfirmationpagePOM';


test('TestCase14', async ({ page }) => {
  await page.goto('https://blazedemo.com/');
  await page.waitForTimeout(2000);
  const homepage = new HomepagePOM(page);
  await page.pause();
  await expect(homepage.getFindFlightsButton()).toBeVisible();

  await homepage.getFromCityListbox().selectOption('Boston');
  await homepage.getToCityListbox().selectOption('London');
  await homepage.getFindFlightsButton().click();

  const resultpage = new ResultpagePOM(page);
  await resultpage.getFlightButton(1).click();
  await page.waitForTimeout(2000);

  const purchasepage = new PurchasepagePOM(page);
  await purchasepage.getNameTextbox().fill('John Doe');
  await purchasepage.getAddressTextbox().fill('123 Main St');
  await purchasepage.getCityTextbox().fill('New York');
  await purchasepage.getStateTextbox().fill('NY');
  await purchasepage.getZipCodeTextbox().fill('10001');
  await purchasepage.getCardTypeListbox().selectOption('Visa');
  await purchasepage.getCreditCardNumberTextbox().fill('4111111111111111');
  await purchasepage.getCreditCardMonthTextbox().fill('12');
  await purchasepage.getCreditCardYearTextbox().fill('2025');
  await purchasepage.getNameOnCardTextbox().fill('John Doe');
  await purchasepage.getRememberMeCheckbox().check();
  await purchasepage.getPurchaseFlightButton().click();

  const confirmationpage = new ConfirmationpagePOM(page);
  await expect(confirmationpage.getConfirmationMessageHeading()).toBeVisible();
  await page.waitForTimeout(2000);
});