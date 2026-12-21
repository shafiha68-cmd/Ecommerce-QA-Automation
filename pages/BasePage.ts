import { Page, Locator, expect } from '@playwright/test';

export class BasePage {

    constructor(protected readonly page: Page) {}

    async navigate(path: string = '/') {
        await this.page.goto(path);
    }

    async click(locator: Locator) {
        await expect(locator).toBeVisible();
        await locator.click();
    }

    async fill(locator: Locator, value: string) {
        await expect(locator).toBeVisible();
        await locator.fill(value);
    }

    async verifyVisible(locator: Locator) {
        await expect(locator).toBeVisible();
    }

    async verifyText(locator: Locator, text: string) {
        await expect(locator).toContainText(text);
    }

    async getPageTitle(): Promise<string> {
        return await this.page.title();
    }

    async takeScreenshot(fileName: string) {
        await this.page.screenshot({
            path: `screenshots/${fileName}.png`,
            fullPage: true
        });
    }
}
