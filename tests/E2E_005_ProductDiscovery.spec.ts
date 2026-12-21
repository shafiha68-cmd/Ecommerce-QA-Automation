import { test, expect } from '../fixtures/test-fixtures';
import { captureScreenshot } from '../utilities/screenshot-helper';
import products from '../test-data/products.json';

test(
    'E2E_005 - Product discovery and selection @smoke @regression',
    async ({
        page,
        homePage,
        searchPage,
        productPage
    }, testInfo) => {

        const product = products.primaryProduct;

        await test.step('Launch ecommerce application', async () => {

            await homePage.openHomePage();

            await captureScreenshot(
                page, testInfo, '01-Homepage'
            );
        });

        await test.step('Search for iPhone product', async () => {

            await searchPage.searchProduct(
                product.searchTerm
            );

            await searchPage.verifySearchResults(
                product.name
            );

            await captureScreenshot(
                page, testInfo, '02-Product-Search-Results'
            );
        });

        await test.step('Select ascending price sorting', async () => {

            await searchPage.sortProducts(
                products.sorting.priceLowToHigh
            );

            await searchPage.verifySearchResults(
                product.name
            );

            await captureScreenshot(
                page, testInfo, '03-Price-Low-To-High'
            );
        });

        await test.step('Select descending price sorting', async () => {

            await searchPage.sortProducts(
                products.sorting.priceHighToLow
            );

            await searchPage.verifySearchResults(
                product.name
            );

            await captureScreenshot(
                page, testInfo, '04-Price-High-To-Low'
            );
        });

        await test.step('Open selected iPhone product', async () => {

            await searchPage.openProduct(
                product.productId
            );

            await productPage.verifyProductDetails(
                product.name
            );

            await captureScreenshot(
                page, testInfo, '05-Product-Details'
            );
        });

        await test.step('Verify default product quantity', async () => {

            await productPage.verifyDefaultQuantity();

            await captureScreenshot(
                page, testInfo, '06-Default-Quantity'
            );
        });

        await test.step('Update product quantity', async () => {

            await productPage.setQuantity(
                product.updatedQuantity
            );

            await captureScreenshot(
                page, testInfo, '07-Updated-Quantity'
            );
        });

        await test.step('Verify product is ready for cart addition', async () => {

            await expect(
                page.locator('#button-cart')
            ).toBeEnabled();

            await captureScreenshot(
                page, testInfo, '08-Ready-To-Add-To-Cart'
            );
        });

        console.log('Product discovery completed successfully');
    }
);
