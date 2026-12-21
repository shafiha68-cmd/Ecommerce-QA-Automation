import { test, expect } from '@playwright/test';
import { CartPage } from '../pages/CartPage';

test(
    'E2E_007 - Shopping cart management @smoke @regression',
    async ({ page }, testInfo) => {

        const cartPage = new CartPage(page);
        const productName = 'iPhone';

        test.setTimeout(120000);

        async function evidence(name: string) {

            const path = testInfo.outputPath(`${name}.png`);

            await page.screenshot({
                path,
                fullPage: true
            });

            await testInfo.attach(name, {
                path,
                contentType: 'image/png'
            });
        }

        await test.step('Launch application', async () => {

            await page.goto('/');

            await evidence('01-Homepage');
        });

        await test.step('Search and select iPhone', async () => {

            const search = page.locator(
                'input[name="search"]:visible'
            ).first();

            await search.fill(productName);

            await page.locator(
                '.pg-search-btn:visible'
            ).first().click();

            await expect(page).toHaveURL(
                url => url.searchParams.get('route') === 'product/search'
            );

            await evidence('02-Search-Results');

            await page.locator(
                'a[href*="product_id=55"]'
            ).filter({
                hasText: /iPhone/i,
                visible: true
            }).first().click();

            await expect(page).toHaveURL(
                url => url.searchParams.get('product_id') === '55'
            );

            await evidence('03-Product-Details');
        });

        await test.step('Add product to shopping cart', async () => {

            await page.locator('#input-quantity').fill('1');

            const [response] = await Promise.all([

                page.waitForResponse(response => {

                    const url = new URL(response.url());

                    return url.searchParams.get('route') ===
                        'checkout/cart.add' &&
                        response.request().method() === 'POST';

                }),

                page.locator('#button-cart').click()
            ]);

            expect(response.status()).toBe(200);

            await expect(
                page.getByText(
                    /Success: You have added iPhone to your shopping cart/i
                ).first()
            ).toBeVisible();

            await evidence('04-Add-To-Cart-Success');
        });

        await test.step('Verify shopping cart details', async () => {

            await cartPage.open();

            await cartPage.verifyProduct(productName);

            await cartPage.verifyQuantity(productName, 1);

            await cartPage.verifyLineTotal(productName, 1);

            await evidence('05-Cart-Quantity-One');
        });

        await test.step('Update quantity from one to two', async () => {

            await cartPage.updateQuantity(productName, 2);

            await cartPage.verifyQuantity(productName, 2);

            await cartPage.verifyLineTotal(productName, 2);
            await cartPage.verifyCartGrandTotal();

            await evidence('06-Cart-Quantity-Two');

            // Reload to confirm the quantity was saved.
            await page.reload();

            await cartPage.verifyQuantity(productName, 2);

            await cartPage.verifyLineTotal(productName, 2);
            await cartPage.verifyCartGrandTotal();

            await evidence('07-Cart-Update-Persisted');
        });

        await test.step('Remove product from shopping cart', async () => {

            await cartPage.removeProduct(productName);

            await cartPage.verifyEmptyCart();

            await evidence('08-Empty-Shopping-Cart');
        });

        console.log('E2E_007 completed successfully');

    }
);

