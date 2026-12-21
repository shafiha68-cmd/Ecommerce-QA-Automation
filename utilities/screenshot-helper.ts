import { Page, TestInfo } from '@playwright/test';

export async function captureScreenshot(
    page: Page,
    testInfo: TestInfo,
    name: string
) {
    const screenshot = await page.screenshot({
        path: testInfo.outputPath(`${name}.png`),
        fullPage: true
    });

    await testInfo.attach(name, {
        body: screenshot,
        contentType: 'image/png'
    });
}
