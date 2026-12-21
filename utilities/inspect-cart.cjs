const { chromium } = require('playwright');

async function inspectCart() {

    console.log('Starting cart inspection...');

    const browser = await chromium.launch({
        headless: false
    });

    const page = await browser.newPage();

    page.setDefaultTimeout(15000);

    const baseURL =
        'https://ecommerce-playground.lambdatest.io';

    try {

        await page.goto(
            baseURL +
            '/index.php?route=product/product&product_id=55'
        );

        console.log('Product page opened');

        await page.locator('#input-quantity').fill('1');

        page.on('request', request => {

            if (
                request.method() === 'POST' ||
                ['xhr', 'fetch'].includes(request.resourceType())
            ) {
                console.log(
                    'REQUEST:',
                    request.method(),
                    request.url()
                );
            }

        });

        page.on('response', response => {

            if (
                ['xhr', 'fetch'].includes(
                    response.request().resourceType()
                )
            ) {
                console.log(
                    'RESPONSE:',
                    response.status(),
                    response.url()
                );
            }

        });

        console.log('Clicking Add to Cart...');

        await page.locator('#button-cart').click();

        // Diagnostic wait only
        await page.waitForTimeout(5000);

        console.log('\n===== PRODUCT PAGE CONTENT =====');

        console.log(await page.locator('body').innerText());

        await page.screenshot({
            path: 'screenshots/Add-To-Cart-Inspection.png',
            fullPage: true
        });

        console.log('Opening shopping cart...');

        await page.goto(
            baseURL + '/index.php?route=checkout/cart'
        );

        console.log('Cart URL:', page.url());
        console.log('Cart Title:', await page.title());

        await page.screenshot({
            path: 'screenshots/Cart-Page-Inspection.png',
            fullPage: true
        });

        console.log('\n===== CART PAGE CONTENT =====');

        console.log(await page.locator('body').innerText());

        console.log('\n===== CART INPUT FIELDS =====');

        console.table(
            await page.locator('input').evaluateAll(
                elements => elements.map(e => ({
                    id: e.id,
                    name: e.name,
                    value: e.value,
                    type: e.type
                }))
            )
        );

        console.log('\n===== CART BUTTONS =====');

        console.table(
            await page.locator('button').evaluateAll(
                elements => elements.map(e => ({
                    id: e.id,
                    text: e.textContent.trim(),
                    title: e.title,
                    class: e.className,
                    onclick: e.getAttribute('onclick'),
                    ariaLabel: e.getAttribute('aria-label')
                }))
            )
        );

        console.log('\n===== CART TABLE =====');

        console.log(
            await page.locator('table').allTextContents()
        );

        console.log('\nCART INSPECTION COMPLETED');

    } catch (error) {

        console.error(error);

        await page.screenshot({
            path: 'screenshots/Cart-Inspection-Failure.png',
            fullPage: true
        }).catch(() => {});

        process.exitCode = 1;

    } finally {

        await browser.close();

    }
}

inspectCart().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
