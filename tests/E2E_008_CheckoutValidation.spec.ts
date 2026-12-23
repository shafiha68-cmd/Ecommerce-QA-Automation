import { test } from '@playwright/test';
import { DemoPurchase } from '../pages/DemoPurchase';

test('E2E_008 - Checkout validation and recovery @regression', async ({ page }, testInfo) => {
    const shop = new DemoPurchase(page, testInfo);
    await test.step('Setup independent registered customer', () => shop.prepareCustomer());
    await test.step('Sign in with registered credentials', () => shop.login());
    await test.step('Search for iPhone and verify cart', () => shop.addPhone());
    await test.step('Omit city, verify validation and correct the form', () => shop.checkoutAddress("invalid"));
    await test.step('Check order total and confirm demo order with COD', () => shop.confirmDemoOrder());
});
