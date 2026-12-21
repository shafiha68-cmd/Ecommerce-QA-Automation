import { test, expect } from '../fixtures/test-fixtures';
import { generateUser } from '../utilities/faker-data';
import { captureScreenshot } from '../utilities/screenshot-helper';

test(
    'E2E_003 - Registration validation and recovery @regression',
    async ({
        page,
        registrationPage,
        loginPage
    }, testInfo) => {

        const user = generateUser();

        await test.step('Open registration page', async () => {

            await registrationPage.open();

            await captureScreenshot(
                page, testInfo, '01-Registration-Page'
            );
        });

        await test.step('Enter invalid registration details', async () => {

            const invalidUser = {
                ...user,
                firstName: '',
                lastName: '',
                password: '12'
            };

            await registrationPage.enterCustomerDetails(
                invalidUser
            );

            await registrationPage.acceptPrivacyPolicy();

            await registrationPage.submitRegistration();
        });

        await test.step('Verify registration validation errors', async () => {

            await expect(page).toHaveURL(
                /route=account\/register/
            );

            const errors = page.locator(
                '.text-danger, .invalid-feedback'
            ).filter({ visible: true });

            await expect(errors.first()).toBeVisible();

            console.log('Registration validation errors displayed');

            await captureScreenshot(
                page, testInfo, '02-Registration-Validation'
            );
        });

        await test.step('Correct customer registration details', async () => {

            await registrationPage.enterCustomerDetails(user);

            await registrationPage.acceptPrivacyPolicy();

            await captureScreenshot(
                page, testInfo, '03-Corrected-Registration'
            );

            await registrationPage.submitRegistration();
        });

        await test.step('Verify successful account creation', async () => {

            await registrationPage.verifyRegistrationSuccess();

            await captureScreenshot(
                page, testInfo, '04-Account-Created'
            );
        });

        await test.step('Logout and verify new customer login', async () => {

            await loginPage.logout();

            await loginPage.login(
                user.email,
                user.password
            );

            await loginPage.verifyLoginSuccess();

            await captureScreenshot(
                page, testInfo, '05-New-Customer-Login'
            );

            await loginPage.logout();

            await captureScreenshot(
                page, testInfo, '06-Logout-Success'
            );
        });
    }
);
