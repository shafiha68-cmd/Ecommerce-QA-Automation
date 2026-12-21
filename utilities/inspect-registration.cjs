const { chromium } = require('playwright');

(async () => {

    const browser = await chromium.launch({
        headless: true
    });

    try {

        const page = await browser.newPage();

        await page.goto(
            'https://ecommerce-playground.lambdatest.io/index.php?route=account/register',
            { waitUntil: 'domcontentloaded' }
        );

        await page.locator('#input-firstname').waitFor({
            timeout: 20000
        });

        console.log('Page URL:', page.url());

        const fields = await page.locator('input').evaluateAll(
            elements => elements.map(element => ({
                id: element.id,
                name: element.name,
                type: element.type,
                placeholder: element.placeholder,
                visible: element.getClientRects().length > 0,
                disabled: element.disabled,
                readOnly: element.readOnly
            }))
        );

        console.table(fields);

        await page.screenshot({
            path: 'screenshots/Registration-Inspection.png',
            fullPage: true
        });

    } finally {
        await browser.close();
    }

})().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
