import { Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {

    constructor(page: Page) {
        super(page);
    }

    async open() {

        await this.page.goto(
            '/index.php?route=account/login'
        );

        await expect(
            this.page.locator('#input-email')
        ).toBeVisible();
    }

    async enterCredentials(
        email: string,
        password: string
    ) {

        await this.page.locator('#input-email')
            .fill(email);

        await this.page.locator('#input-password')
            .fill(password);
    }

    async clickLogin() {

        await this.page.getByRole('button', {
            name: 'Login',
            exact: true
        }).click();
    }

    async login(email: string, password: string) {

        await this.open();

        await this.enterCredentials(email, password);

        await this.clickLogin();
    }

    async verifyLoginSuccess() {

        await expect(this.page).toHaveURL(
            url => url.searchParams.get('route') === 'account/account'
        );

        await expect(this.page).toHaveTitle(
            /My Account/i
        );

        const accountLinks = this.page.locator(
            'a[href*="route=account/edit"], ' +
            'a[href*="route=account/password"], ' +
            'a[href*="route=account/order"]'
        ).filter({ visible: true });

        await expect(accountLinks.first()).toBeVisible();

        console.log('Login successful - Account page verified');
    }

    async verifyLoginFailure() {

        await expect(
            this.page.locator('.alert-danger')
        ).toContainText('Warning');

        console.log('Invalid login validated successfully');
    }

    async logout() {

        await this.page.goto(
            '/index.php?route=account/logout'
        );

        await expect(
            this.page.getByRole('heading', {
                name: 'Account Logout'
            })
        ).toBeVisible();

        console.log('Logout successful');
    }
}
