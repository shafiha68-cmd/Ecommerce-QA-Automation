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

        // One product, USD, no coupons or quantity discounts in this scenario.
        let originalUnit: number | undefined;
        async function checkCart(quantity: number, stage: string) {
            await test.step(stage + ' | product and quantity', async () => {
                await cartPage.verifyProduct(productName);
                await cartPage.verifyQuantity(productName, quantity);
                await evidence(stage);
            });

            const prices = await cartPage.readPrices(productName);
            const { unit, line, subtotal, eco, vat, total } = prices;
            if (originalUnit === undefined) originalUnit = unit;
            const expected = originalUnit * quantity;
            const lineExpected = unit * quantity;
            const details = {
                browser: testInfo.project.name, stage, productName, quantity,
                currency: 'USD', amountsInCents: prices,
                expectedLineCents: lineExpected,
                lineDifferenceCents: line - lineExpected,
                expectedGrandCents: expected,
                summarySumCents: subtotal + eco + vat
            };
            await testInfo.attach(stage + '-prices.json', {
                body: JSON.stringify(details, null, 2),
                contentType: 'application/json'
            });

            // Keep the failure visible while allowing reload and cleanup to run.
            await test.step(stage + ' | product row total', async () => {
                const money = (cents: number) => '$' + (cents / 100).toFixed(2);
                const message = stage + ': ' + quantity + ' x ' + money(unit)
                    + ' = ' + money(lineExpected) + ', row shows ' + money(line);
                console.log(message);
                if (line !== lineExpected) {
                    testInfo.annotations.push({ type: 'Cart discrepancy', description: message });
                }
                expect.soft(line, message).toBe(lineExpected);
            });

            await test.step(stage + ' | grand total and taxes', async () => {
                expect.soft(unit, stage + ' unit price must stay unchanged').toBe(originalUnit);
                expect.soft(total, stage + ' subtotal plus Eco Tax and VAT').toBe(subtotal + eco + vat);
                expect.soft(total, stage + ' original unit price times quantity').toBe(expected);
            });
        }

        await cartPage.open();
        await checkCart(1, '05-Cart-Quantity-One');

        await test.step('Update quantity from one to two', async () => {
            const before = await cartPage.subtotalText();
            await cartPage.updateQuantity(productName, 2);
            await cartPage.waitForSubtotalChange(before);
        });
        await checkCart(2, '06-Cart-Quantity-Two');

        await page.reload();
        await checkCart(2, '07-Cart-Update-Persisted');

        await test.step('Remove product from shopping cart', async () => {

            await cartPage.removeProduct(productName);

            await cartPage.verifyEmptyCart();

            await evidence('08-Empty-Shopping-Cart');
        });

        console.log('E2E_007 recorded errors:', testInfo.errors.length);

    }
);

