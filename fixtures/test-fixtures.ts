import { test as base, expect } from '@playwright/test';

import { HomePage } from '../pages/HomePage';
import { RegistrationPage } from '../pages/RegistrationPage';
import { LoginPage } from '../pages/LoginPage';
import { SearchPage } from '../pages/SearchPage';
import { ProductPage } from '../pages/ProductPage';
import { WishlistPage } from '../pages/WishlistPage';
import { CartPage } from '../pages/CartPage';

type TestFixtures = {

    homePage: HomePage;
    registrationPage: RegistrationPage;
    loginPage: LoginPage;
    searchPage: SearchPage;
    productPage: ProductPage;
    wishlistPage: WishlistPage;
    cartPage: CartPage;

};

export const test = base.extend<TestFixtures>({

    homePage: async ({ page }, use) => {
        await use(new HomePage(page));
    },

    registrationPage: async ({ page }, use) => {
        await use(new RegistrationPage(page));
    },

    loginPage: async ({ page }, use) => {
        await use(new LoginPage(page));
    },

    searchPage: async ({ page }, use) => {
        await use(new SearchPage(page));
    },

    productPage: async ({ page }, use) => {
        await use(new ProductPage(page));
    },

    wishlistPage: async ({ page }, use) => {
        await use(new WishlistPage(page));
    },

    cartPage: async ({ page }, use) => {
        await use(new CartPage(page));
    }

});

export { expect };
