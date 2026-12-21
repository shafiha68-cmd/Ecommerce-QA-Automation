import { Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export interface UserData {
    firstName: string;
    lastName: string;
    email: string;
    telephone: string;
    password: string;
}

export class RegistrationPage extends BasePage {

    constructor(page: Page) {
        super(page);
    }

    async open() {

        await this.page.goto(
            '/index.php?route=account/register'
        );

        await expect(
            this.page.locator('#input-firstname')
        ).toBeVisible();
    }

    async enterCustomerDetails(user: UserData) {

        await this.page.locator('#input-firstname')
            .fill(user.firstName);

        await this.page.locator('#input-lastname')
            .fill(user.lastName);

        await this.page.locator('#input-email')
            .fill(user.email);

        await this.page.locator('#input-password')
            .fill(user.password);
    }

    async acceptPrivacyPolicy() {

        const privacyPolicy = this.page.locator(
            'input[name="agree"][type="checkbox"]'
        );

        await privacyPolicy.check();

        await expect(privacyPolicy).toBeChecked();
    }

    async submitRegistration() {

        await this.page.getByRole('button', {
            name: 'Continue',
            exact: true
        }).click();
    }

    async verifyRegistrationSuccess() {

        await expect(
            this.page.getByRole('heading', {
                name: /Your Account Has Been Created/i
            })
        ).toBeVisible();
    }

    async registerUser(user: UserData) {

        await this.open();

        await this.enterCustomerDetails(user);

        await this.acceptPrivacyPolicy();

        await this.submitRegistration();

        await this.verifyRegistrationSuccess();
    }
}
