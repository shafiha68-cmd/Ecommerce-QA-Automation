import { test, expect } from '../fixtures/test-fixtures';
import { generateUser } from '../utilities/faker-data';
import { captureScreenshot } from '../utilities/screenshot-helper';

test(
    'E2E_006 - Wishlist purchase @smoke @regression',
    async ({
        page,
        homePage,
        registrationPage,
        loginPage,
        searchPage,
        productPage,
        wishlistPage,
        cartPage
    }, testInfo) => {

        test.setTimeout(180000);

        const user = generateUser();
        const productName = 'iPhone';
        const productId = '55';

        await test.step('Launch application', async () => {

            await homePage.openHomePage();

            await captureScreenshot(
                page, testInfo, '01-Homepage'
            );
        });

        await test.step('Register new customer', async () => {

            await registrationPage.open();

            await registrationPage.enterCustomerDetails(user);

            await registrationPage.acceptPrivacyPolicy();

            await captureScreenshot(
                page, testInfo, '02-Customer-Registration'
            );

            await registrationPage.submitRegistration();

            await registrationPage.verifyRegistrationSuccess();

            await captureScreenshot(
                page, testInfo, '03-Account-Success'
            );
        });

        await test.step('Authenticate registered customer', async () => {

            await page.goto(
                '/index.php?route=account/login'
            );

            if (
                new URL(page.url()).searchParams.get('route')
                !== 'account/account'
            ) {

                await loginPage.enterCredentials(
                    user.email,
                    user.password
                );

                await loginPage.clickLogin();
            }

            await loginPage.verifyLoginSuccess();

            await captureScreenshot(
                page, testInfo, '04-Login-Success'
            );

            console.log('Customer authentication verified');
        });

        await test.step('Search for iPhone', async () => {

            await searchPage.searchProduct(productName);

            await searchPage.verifySearchResults(productName);

            await captureScreenshot(
                page, testInfo, '05-Search-Results'
            );
        });

        await test.step('Select iPhone product', async () => {

            await searchPage.openProduct(productId);

            await productPage.verifyProductDetails(productName);

            await captureScreenshot(
                page, testInfo, '06-Product-Details'
            );
        });

        await test.step('Add product to wishlist', async () => {

            await productPage.addToWishlist(productName);

            await captureScreenshot(
                page, testInfo, '07-Add-To-Wishlist'
            );
        });

        await test.step('Verify product in wishlist', async () => {

            await wishlistPage.open();

            await wishlistPage.verifyProduct(productName);

            await captureScreenshot(
                page, testInfo, '08-Wishlist-Verification'
            );
        });

        await test.step('Add wishlist product to cart', async () => {

            await wishlistPage.addProductToCart(productName);

            await captureScreenshot(
                page, testInfo, '09-Wishlist-To-Cart'
            );
        });

        await test.step('Verify shopping cart', async () => {

            await cartPage.open();

            await cartPage.verifyProduct(productName);

            await cartPage.verifyQuantity(productName, 1);

            await captureScreenshot(
                page, testInfo, '10-Shopping-Cart'
            );
        });

        await test.step('Remove product from wishlist', async () => {

            await wishlistPage.open();

            await wishlistPage.removeProduct(productName);

            await wishlistPage.verifyEmptyWishlist();

            await captureScreenshot(
                page, testInfo, '11-Wishlist-Removal'
            );
        });

        console.log('E2E_006 completed successfully');
    }
);
