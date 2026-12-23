import { test } from '@playwright/test';
import { DemoPurchase } from '../pages/DemoPurchase';

test('E2E_001 - New customer purchase @smoke @regression', async ({ page }, testInfo) => {
    const shop = new DemoPurchase(page, testInfo);
    await test.step('Register new customer and sign out', () => shop.prepareCustomer());
    await test.step('Sign in with registered credentials', () => shop.login());
    await test.step('Search for iPhone and verify cart', () => shop.addPhone());
    await test.step('Enter delivery address', () => shop.checkoutAddress("new"));
    await test.step('Check order total and confirm demo order with COD', () => shop.confirmDemoOrder());
});
