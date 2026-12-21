import { Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class HomePage extends BasePage {

    constructor(page: Page) {
        super(page);
    }

    async openHomePage() {
        await this.page.goto('/');
        await expect(this.page).toHaveTitle(/Your Store|LambdaTest/i);
    }

    async openRegistration() {
        await this.page.goto(
            '/index.php?route=account/register'
        );
    }

    async openLogin() {
        await this.page.goto(
            '/index.php?route=account/login'
        );
    }

    async searchProduct(productName: string) {
        await this.page.goto(
            `/index.php?route=product/search&search=${encodeURIComponent(productName)}`
        );
    }
}
