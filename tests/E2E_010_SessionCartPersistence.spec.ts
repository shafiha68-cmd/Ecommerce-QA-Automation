import { test } from '@playwright/test';
import { DemoPurchase } from '../pages/DemoPurchase';

test('E2E_010 - Session and cart persistence @regression', async ({ page }, testInfo) => {
    const shop = new DemoPurchase(page, testInfo);
    await test.step('Setup independent registered customer', () => shop.prepareCustomer());
    await test.step('Sign in with registered credentials', () => shop.login());
    await test.step('Search for iPhone and verify cart', () => shop.addPhone());
    await test.step('Sign out and sign back in to check the cart', () => shop.checkPersistence());
    await test.step('Enter delivery address', () => shop.checkoutAddress("new"));
    await test.step('Check order total and confirm demo order with COD', () => shop.confirmDemoOrder());
    await test.step('Sign out', () => shop.logout());
});
