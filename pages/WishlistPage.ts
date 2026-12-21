import { Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class WishlistPage extends BasePage {

    private authenticatedWishlistUrl: string | undefined;

    constructor(page: Page) {
        super(page);
    }

    // Open wishlist page
    async open() {

        if (this.authenticatedWishlistUrl) {

            await this.page.goto(
                this.authenticatedWishlistUrl
            );

        } else {

            const notificationLink = this.page.getByRole('link', {
                name: /Wish List\s*\(\d+\)/i
            }).filter({ visible: true }).first();

            if (await notificationLink.isVisible()) {

                await notificationLink.click();

            } else {

                const accountWishlistLink = this.page
                    .getByRole('complementary')
                    .getByRole('link', {
                        name: /Wish List/i
                    });

                if (await accountWishlistLink.isVisible()) {

                    await accountWishlistLink.click();

                } else {

                    const wishlistLink = this.page.locator(
                        'header a[href*="route=account/wishlist"], ' +
                        'footer a[href*="route=account/wishlist"]'
                    ).filter({ visible: true }).first();

                    await expect(wishlistLink).toBeVisible();

                    await wishlistLink.click();
                }
            }
        }

        await expect(this.page).toHaveURL(
            url => url.searchParams.get('route') === 'account/wishlist'
        );

        await expect(this.page).toHaveTitle('My Wishlist');

        await expect(
            this.page.getByRole('heading', {
                name: 'My Wishlist',
                exact: true
            })
        ).toBeVisible();

        // Preserve authenticated URL for this test session
        const accountLink = this.page
            .getByRole('complementary')
            .getByRole('link', {
                name: /Wish List/i
            });

        if (await accountLink.isVisible()) {

            const href = await accountLink.getAttribute('href');

            if (href) {
                this.authenticatedWishlistUrl =
                    new URL(href, this.page.url()).href;
            }

        } else {

            this.authenticatedWishlistUrl = this.page.url();
        }

        console.log('Wishlist page opened successfully');
    }

    // Locate product row
    private productRow(productName: string) {

        return this.page.getByRole('row').filter({
            has: this.page.getByRole('link', {
                name: productName,
                exact: true
            })
        });
    }

    // Verify product in wishlist
    async verifyProduct(productName: string) {

        await expect(
            this.productRow(productName)
        ).toBeVisible();

        console.log('Wishlist product verified:', productName);
    }

    // Add wishlist product to cart
    async addProductToCart(productName: string) {

        const row = this.productRow(productName);

        await expect(row).toBeVisible();

        const cartButton = row.getByRole('button', {
            name: 'Add to Cart',
            exact: true
        });

        await expect(cartButton).toBeVisible();

        await expect(cartButton).toBeEnabled();

        await cartButton.click();

        await expect(
            this.page.getByText(
                /Success:.*shopping cart/i
            ).first()
        ).toBeVisible();

        console.log('Wishlist product added to cart:', productName);
    }

    // Remove product from wishlist
    async removeProduct(productName: string) {

        const row = this.productRow(productName);

        await expect(row).toBeVisible();

        const removeButton = row.getByRole('link', {
            name: 'Remove',
            exact: true
        });

        await expect(removeButton).toBeVisible();

        await removeButton.click();

        await expect(row).toHaveCount(0);

        console.log('Product removed from wishlist:', productName);
    }

    // Verify empty wishlist
    async verifyEmptyWishlist() {

        await expect(this.page).toHaveURL(
            url => url.searchParams.get('route') === 'account/wishlist'
        );

        await expect(this.page).toHaveTitle('My Wishlist');

        await expect(
            this.page.getByRole('heading', {
                name: 'My Wishlist',
                exact: true
            })
        ).toBeVisible();

        await expect(
            this.page.getByRole('table')
                .getByRole('button', {
                    name: 'Add to Cart',
                    exact: true
                })
        ).toHaveCount(0);

        await expect(
            this.page.getByRole('table')
                .getByRole('link', {
                    name: 'Remove',
                    exact: true
                })
        ).toHaveCount(0);

        await expect(
            this.page.getByRole('columnheader', {
                name: 'Product Name',
                exact: true
            })
        ).toHaveCount(0);

        console.log('Empty wishlist verified successfully');
    }
}

