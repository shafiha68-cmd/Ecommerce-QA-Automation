import { Page, expect } from '@playwright/test';

export class CartPage {

    constructor(private readonly page: Page) {}

    // Locate the product row in the shopping cart
    private productRow(productName: string) {

        return this.page.locator('tr')
            .filter({ hasText: productName })
            .filter({
                has: this.page.locator('input[name="quantity"]')
            });
    }

    // Open shopping cart
    async open() {

        await this.page.goto(
            '/index.php?route=checkout/cart'
        );

        await expect(this.page).toHaveURL(
            url => url.searchParams.get('route') === 'checkout/cart'
        );
    }

    // Verify product is available in the cart
    async verifyProduct(productName: string) {

        await expect(
            this.productRow(productName)
        ).toBeVisible();

        console.log(`Product verified: ${productName}`);
    }

    // Verify product quantity
    async verifyQuantity(productName: string, quantity: number) {

        await expect(
            this.productRow(productName)
                .locator('input[name="quantity"]')
        ).toHaveValue(String(quantity));

        console.log(`Quantity verified: ${quantity}`);
    }

    // Update product quantity
    async updateQuantity(productName: string, quantity: number) {

        const row = this.productRow(productName);

        await row.locator('input[name="quantity"]')
            .fill(String(quantity));

        await row.getByRole('button', {
            name: 'Update',
            exact: true
        }).click();

        console.log(`Quantity update requested: ${quantity}`);
    }

    // Convert displayed currency into cents
    private toCents(value: string): number {

        const cleaned = value.replace(/[^0-9.]/g, '');

        if (!cleaned || !Number.isFinite(Number(cleaned))) {

            throw new Error(`Invalid price: ${value}`);
        }

        return Math.round(Number(cleaned) * 100);
    }

    // Verify product quantity and line total
    async verifyLineTotal(productName: string, quantity: number) {

        const row = this.productRow(productName);
        const cells = row.locator('td');

        await expect(row).toBeVisible();

        await this.verifyQuantity(productName, quantity);

        const softExpect = expect.configure({ soft: true });

        await softExpect.poll(async () => {

            const actualQuantity = Number(
                await row.locator(
                    'input[name="quantity"]'
                ).inputValue()
            );

            const unitPrice = this.toCents(
                await cells.nth(3).innerText()
            );

            const actualTotal = this.toCents(
                await cells.nth(4).innerText()
            );

            const expectedTotal = unitPrice * quantity;

            console.log({
                product: productName,
                actualQuantity,
                expectedQuantity: quantity,
                unitPrice: unitPrice / 100,
                expectedTotal: expectedTotal / 100,
                actualTotal: actualTotal / 100,
                difference: (actualTotal - expectedTotal) / 100
            });

            return {
                quantity: actualQuantity,
                difference: actualTotal - expectedTotal
            };

        }, {
            timeout: 15000,
            message: 'Verify cart quantity and line total'
        }).toEqual({
            quantity: quantity,
            difference: 0
        });

        console.log('Cart line total check completed - see report');
    }

    // Remove product from shopping cart
    async removeProduct(productName: string) {

        const row = this.productRow(productName);

        await row.locator(
            'button[aria-label="Remove"], ' +
            'a[aria-label="Remove"], ' +
            'button[title="Remove"], ' +
            'a[title="Remove"], ' +
            'a[href*="cart.remove"], ' +
            'button.btn-danger'
        ).click();

        await expect(row).toHaveCount(0);

        console.log(`Product removed: ${productName}`);
    }

    // Verify shopping cart is empty
    async verifyEmptyCart() {

        await expect(
            this.page.locator('input[name="quantity"]')
        ).toHaveCount(0);

        await expect(
            this.page.getByText(
                /shopping cart is empty|cart is empty|no products in your cart/i
            ).first()
        ).toBeVisible();

        console.log('Empty shopping cart verified successfully');
    }

    // Verify shopping cart grand total including taxes
    async verifyCartGrandTotal() {

        const subtotal = this.page.getByRole('row')
            .filter({ hasText: /Sub-Total/i })
            .getByRole('cell').last();

        const ecoTax = this.page.getByRole('row')
            .filter({ hasText: /Eco Tax/i })
            .getByRole('cell').last();

        const vat = this.page.getByRole('row')
            .filter({ hasText: /VAT/i })
            .getByRole('cell').last();

        const total = this.page.getByRole('row')
            .filter({
                has: this.page.getByRole('cell', {
                    name: 'Total',
                    exact: true
                })
            })
            .getByRole('cell').last();

        await expect.poll(async () => {

            const subtotalValue = this.toCents(
                await subtotal.innerText()
            );

            const ecoTaxValue = this.toCents(
                await ecoTax.innerText()
            );

            const vatValue = this.toCents(
                await vat.innerText()
            );

            const totalValue = this.toCents(
                await total.innerText()
            );

            const expectedGrandTotal =
                subtotalValue + ecoTaxValue + vatValue;

            console.log({
                subtotal: subtotalValue / 100,
                ecoTax: ecoTaxValue / 100,
                vat: vatValue / 100,
                expectedGrandTotal: expectedGrandTotal / 100,
                actualGrandTotal: totalValue / 100
            });

            return totalValue - expectedGrandTotal;

        }, {
            timeout: 15000,
            message: 'Verify shopping cart grand total'
        }).toBe(0);

        console.log('Cart grand total verified successfully');
    }
}
