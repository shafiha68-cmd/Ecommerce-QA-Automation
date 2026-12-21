const { chromium } = require('playwright');

(async () => {

    const browser = await chromium.launch({
        headless: true
    });

    try {

        const page = await browser.newPage();

        const baseURL =
            'https://ecommerce-playground.lambdatest.io';

        await page.goto(baseURL, {
            waitUntil: 'domcontentloaded'
        });

        console.log('\n===== HOMEPAGE SEARCH FIELDS =====');

        console.table(
            await page.locator('input[name="search"]')
                .evaluateAll(elements => elements.map(e => ({
                    id: e.id,
                    name: e.name,
                    placeholder: e.placeholder,
                    visible: e.getClientRects().length > 0
                })))
        );

        await page.goto(
            baseURL + '/index.php?route=product/search&search=iphone',
            { waitUntil: 'domcontentloaded' }
        );

        console.log('\n===== SEARCH PAGE =====');
        console.log('URL:', page.url());
        console.log('Title:', await page.title());

        console.log('\n===== HEADINGS =====');

        console.log(
            await page.locator('h1,h2,h3,h4')
                .allTextContents()
        );

        console.log('\n===== SORTING OPTIONS =====');

        console.table(
            await page.locator('select')
                .evaluateAll(elements => elements.map(e => ({
                    id: e.id,
                    name: e.name,
                    options: Array.from(e.options)
                        .map(o => o.text).join(' | ')
                })))
        );

        console.log('\n===== PRODUCT LINKS =====');

        const products = await page.locator(
            'a[href*="product_id="]'
        ).evaluateAll(elements => elements
            .filter(e => e.textContent.trim())
            .map(e => ({
                text: e.textContent.trim(),
                href: e.href
            })).slice(0, 15));

        console.table(products);

        console.log('\n===== FILTER ELEMENTS =====');

        console.table(
            await page.locator('input[type="checkbox"]')
                .evaluateAll(elements => elements.map(e => ({
                    id: e.id,
                    name: e.name,
                    value: e.value
                })).slice(0, 20))
        );

        await page.screenshot({
            path: 'screenshots/Product-Search-Inspection.png',
            fullPage: true
        });

        const product = products.find(
            p => /iphone/i.test(p.text)
        );

        if (!product) {
            throw new Error('No iPhone product link found');
        }

        await page.goto(product.href, {
            waitUntil: 'domcontentloaded'
        });

        console.log('\n===== PRODUCT DETAILS PAGE =====');
        console.log('URL:', page.url());
        console.log('Title:', await page.title());

        console.log('\n===== PRODUCT BUTTONS =====');

        console.table(
            await page.locator('button, input[type="submit"]')
                .evaluateAll(elements => elements.map(e => ({
                    id: e.id,
                    text: e.textContent.trim() || e.value || '',
                    title: e.title,
                    class: e.className,
                    visible: e.getClientRects().length > 0
                })).filter(e => e.visible).slice(0, 30))
        );

        console.log('\n===== PRODUCT INPUT FIELDS =====');

        console.table(
            await page.locator('input, select')
                .evaluateAll(elements => elements.map(e => ({
                    id: e.id,
                    name: e.name,
                    type: e.type,
                    value: e.value,
                    visible: e.getClientRects().length > 0
                })).filter(e => e.visible))
        );

        await page.screenshot({
            path: 'screenshots/Product-Details-Inspection.png',
            fullPage: true
        });

    } finally {

        await browser.close();
    }

})().catch(error => {

    console.error(error);
    process.exitCode = 1;

});
