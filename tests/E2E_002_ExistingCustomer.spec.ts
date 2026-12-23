import { test } from '@playwright/test';
import { DemoPurchase } from '../pages/DemoPurchase';

test('E2E_002 - Existing customer purchase @smoke @regression', async ({ page }, testInfo) => {
    const shop = new DemoPurchase(page, testInfo);
    await test.step('Setup independent registered customer', () => shop.prepareCustomer());
    await test.step('Sign in with registered credentials', () => shop.login());
    await test.step('Browse Phones and add one iPhone', () => shop.addPhone(true));
    await test.step('Enter delivery address', () => shop.checkoutAddress("new"));
    await test.step('Check order total and confirm demo order with COD', () => shop.confirmDemoOrder());
    await test.step('Verify new order, address, quantity and total', () => shop.verifyHistory());
    await test.step('Sign out', () => shop.logout());
});
