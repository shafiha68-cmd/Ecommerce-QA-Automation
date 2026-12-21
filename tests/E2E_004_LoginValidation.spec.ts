import { test, expect } from '../fixtures/test-fixtures';
import { generateUser } from '../utilities/faker-data';
import { captureScreenshot } from '../utilities/screenshot-helper';

test(
    'E2E_004 - Authentication validation and recovery @smoke @regression',
    async ({
        page,
        homePage,
        registrationPage,
        loginPage
    }, testInfo) => {

        const user = generateUser();

        await test.step('Launch application', async () => {

            await homePage.openHomePage();

            await captureScreenshot(
                page, testInfo, '01-Homepage'
            );
        });

        await test.step('Register new customer', async () => {

            await registrationPage.registerUser(user);

            await captureScreenshot(
                page, testInfo, '02-Registration-Success'
            );
        });

        await test.step('Logout after registration', async () => {

            await loginPage.logout();
        });

        await test.step('Login with invalid credentials', async () => {

            await loginPage.login(
                user.email,
                'IncorrectPassword123'
            );

            await loginPage.verifyLoginFailure();

            await captureScreenshot(
                page, testInfo, '03-Invalid-Login'
            );
        });

        await test.step('Login with valid credentials', async () => {

            await loginPage.login(
                user.email,
                user.password
            );

            await loginPage.verifyLoginSuccess();

            await captureScreenshot(
                page, testInfo, '04-Login-Success'
            );
        });

        await test.step('Logout and verify session termination', async () => {

            await loginPage.logout();

            await captureScreenshot(
                page, testInfo, '05-Logout-Success'
            );

            await page.goto(
                '/index.php?route=account/account'
            );

            await expect(page).toHaveURL(
                /route=account\/login/
            );

            await captureScreenshot(
                page, testInfo, '06-Session-Terminated'
            );
        });
    }
);
