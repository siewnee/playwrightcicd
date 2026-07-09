/----- Interacting with Javascript Alerts -----/
 
 
import { test, expect } from '@playwright/test'
 
test("TestCase8", async ({page})=>{
    await page.goto("https://blazedemo.com/")
    await page.waitForTimeout(2000)
 
    await page.locator("select[name='fromPort']").selectOption({label: "Boston"})
    await page.waitForTimeout(2000)
    await page.locator("select[name='toPort']").selectOption({label: "London"})
    await page.waitForTimeout(2000)
 
    await page.locator("input[type='submit']").click()
 
    let buttons = await page.locator("input[value='Choose This Flight']")
    await expect(buttons).toHaveCount(5)
 
 

   

})
