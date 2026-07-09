//-----My first Playwright spec file---- go to google.com-//

import{test,expect}from'@playwright/test';

test("TestCase1",async({page})=>{

await page.goto("https://www.google.com/")
await expect(page).toHaveTitle("Google")
await page.waitForTimeout(3000)
})

