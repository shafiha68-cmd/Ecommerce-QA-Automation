import { Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class SearchPage extends BasePage {

    constructor(page: Page) {
        super(page);
    }

    async searchProduct(productName: string) {
        // WebKit readiness v1
        await expect(this.page.locator('#page-preloader.active')).toBeHidden();

        await this.page.goto('/');

        const searchBox = this.page.locator(
            'input[name="search"]'
        ).filter({ visible: true }).first();

        await searchBox.fill(productName);

        await this.page.locator('.pg-search-btn')
            .filter({ visible: true })
            .first()
            .click();

        // Poll the current URL, including the submitted term, even during slow navigation.
        await expect.poll(() => {
            const params = new URL(this.page.url()).searchParams;
            return [params.get('route'), params.get('search')?.trim().toLowerCase()];
        }, {timeout: 30000, message: 'Search route and submitted query'})
            .toEqual(['product/search', productName.trim().toLowerCase()]);
    }

    async verifySearchResults(productName: string) {

        await expect(this.page).toHaveTitle(
            new RegExp(productName, 'i')
        );

        const products = this.page.locator(
            'a[href*="product_id="]'
        ).filter({
            hasText: productName,
            visible: true
        });

        await expect(products.first()).toBeVisible();

        console.log('Matching product links:', await products.count());
    }

    async sortProducts(sortOption: string) {

        const sortDropdown = this.page.locator('#input-sort');

        await sortDropdown.selectOption({
            label: sortOption
        });

        await expect(
            sortDropdown.locator('option:checked')
        ).toHaveText(sortOption);
    }

    async selectCategory(category: string) {

        await this.page.locator('#input-category')
            .selectOption({ label: category });

        await expect(
            this.page.locator('#input-category option:checked')
        ).toHaveText(category);
    }

    async openProduct(productId: string) {

        const product = this.page.locator(
            `a[href*="product_id=${productId}"]`
        ).filter({
            hasText: /iPhone/i,
            visible: true
        }).first();

        await expect(product).toBeVisible();

        await product.click();

        await expect(this.page).toHaveURL(
            new RegExp(`product_id=${productId}(?:&|$)`)
        );
    }
}

