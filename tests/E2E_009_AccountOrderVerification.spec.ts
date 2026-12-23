import { test } from '@playwright/test';
import { DemoPurchase } from '../pages/DemoPurchase';

test('E2E_009 - Saved address and order verification @regression', async ({ page }, testInfo) => {
    const shop = new DemoPurchase(page, testInfo);
    await test.step('Setup independent registered customer', () => shop.prepareCustomer());
    await test.step('Sign in with registered credentials', () => shop.login());
    await test.step('Save a new address in the address book', () => shop.saveAddress());
    await test.step('Search for iPhone and verify cart', () => shop.addPhone());
    await test.step('Select the saved address', () => shop.checkoutAddress("saved"));
    await test.step('Check order total and confirm demo order with COD', () => shop.confirmDemoOrder());
    await test.step('Verify new order, address, quantity and total', () => shop.verifyHistory());
    await test.step('Sign out', () => shop.logout());
});
