import { Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class ProductPage extends BasePage {

    constructor(page: Page) {
        super(page);
    }

    async openProduct(productId: string) {

        await this.page.goto(
            `/index.php?route=product/product&product_id=${productId}`
        );
    }

    async verifyProductDetails(productName: string) {

        await expect(this.page).toHaveTitle(
            new RegExp(productName, 'i')
        );

        await expect(
            this.page.locator('#input-quantity')
        ).toBeVisible();

        await expect(
            this.page.locator('#button-cart')
        ).toBeVisible();

        await expect(
            this.page.locator('#button-cart')
        ).toBeEnabled();

        console.log('Product details verified:', productName);
    }

    async verifyDefaultQuantity() {

        await expect(
            this.page.locator('#input-quantity')
        ).toHaveValue('1');
    }

    async setQuantity(quantity: number) {

        await this.page.locator('#input-quantity')
            .fill(String(quantity));

        await expect(
            this.page.locator('#input-quantity')
        ).toHaveValue(String(quantity));
    }

    async addToCart() {

        await this.page.locator('#button-cart').click();
    }

    async addToWishlist(productName: string) {

        const wishlistButton = this.page.locator(
            'button[title="Add to Wish List"], ' +
            'button[aria-label="Add to Wish List"], ' +
            'button[data-original-title="Add to Wish List"], ' +
            'button[onclick*="wishlist.add"]'
        ).filter({ visible: true }).first();

        await expect(wishlistButton).toBeVisible();
        await expect(wishlistButton).toBeEnabled();

        await wishlistButton.click();

        const successMessage = this.page.getByText(
            /Success:.*wish\s*list/i
        ).first();

        await expect(successMessage).toBeVisible();
        await expect(successMessage).toContainText(productName);

        console.log('Product added to wishlist:', productName);
    }

    async openCart() {

        await this.page.goto(
            '/index.php?route=checkout/cart'
        );
    }
}
