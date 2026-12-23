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

    // This test uses USD prices. Reject missing, signed or ambiguous amounts.
    private toCents(text: string): number {
        const price = text.trim();
        if (!/^\$(?:\d+|\d{1,3}(?:,\d{3})+)\.\d{2}$/.test(price)) {
            throw new Error('Unexpected USD amount: ' + text);
        }
        return Number(price.replace(/[$,.]/g, ''));
    }

    private summaryCell(label: RegExp) {
        return this.page.getByRole('row')
            .filter({ has: this.page.getByRole('cell', { name: label }) })
            .getByRole('cell').last();
    }

    async subtotalText() {
        return (await this.summaryCell(/^Sub-Total$/i).innerText()).trim();
    }

    async waitForSubtotalChange(before: string) {
        // Typing "2" changes the input immediately, before the server saves it.
        await expect.poll(() => this.subtotalText(), {
            timeout: 15000,
            message: 'Wait for the cart subtotal to refresh after Update'
        }).not.toBe(before);
    }

    async readPrices(productName: string) {
        const cells = this.productRow(productName).locator('td');
        const amounts = await Promise.all([
            cells.nth(3).innerText(),
            cells.nth(4).innerText(),
            this.subtotalText(),
            this.summaryCell(/^Eco Tax/i).innerText(),
            this.summaryCell(/^VAT/i).innerText(),
            this.summaryCell(/^Total$/i).innerText()
        ]);
        const [unit, line, subtotal, eco, vat, total] =
            amounts.map(value => this.toCents(value));
        return { unit, line, subtotal, eco, vat, total };
    }

    // Preserve the original public method for other specs.
    async verifyLineTotal(productName: string, quantity: number) {
        await this.verifyQuantity(productName, quantity);
        const cells = this.productRow(productName).locator('td');
        await expect.configure({ soft: true }).poll(async () => {
            const unit = this.toCents(await cells.nth(3).innerText());
            return this.toCents(await cells.nth(4).innerText()) - unit * quantity;
        }, { timeout: 15000, message: 'Line total difference in cents' }).toBe(0);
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
