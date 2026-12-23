import { expect, test, type Page, type TestInfo } from '@playwright/test';
import { randomUUID } from 'node:crypto';

const origin = 'https://ecommerce-playground.lambdatest.io';
const street = '17 Demo Lane';

export class DemoPurchase {
    private readonly email = 'qa_' + randomUUID() + '@example.com';
    private readonly password = 'Qa!' + randomUUID().slice(0, 9) + '5';
    private orderLink = '';
    private unit = '';
    private orderTotal = '';

    constructor(private readonly page: Page, private readonly info: TestInfo) {
        test.setTimeout(180000);
        if (new URL(info.project.use.baseURL || origin).origin !== origin)
            throw new Error('These demo orders require the LambdaTest playground base URL.');
    }

    private guard() {
        expect(new URL(this.page.url()).origin, 'Only use the demo store').toBe(origin);
    }

    private async open(route: string) {
        await this.page.goto(origin + '/index.php?route=' + route, { waitUntil: 'domcontentloaded' });
        this.guard();
    }

    private async evidence(name: string) {
        await this.info.attach(name, {
            body: await this.page.screenshot({fullPage: true}),
            contentType: 'image/png'
        });
    }

    async prepareCustomer() {
        const p = this.page;
        // Finish the first visit before opening the session-dependent form.
        await p.goto(origin, {waitUntil:'load'});
        this.guard();
        await this.open('account/register');
        await p.waitForLoadState('load');
        await expect(p.locator('#page-preloader.active')).toBeHidden();
        const form = p.locator('#form-register');
        await expect(form).toBeVisible();
        await expect(form).toHaveAttribute('action', /register_token=[^&]+/);
        await p.locator('#input-firstname').fill('Test');
        await p.locator('#input-lastname').fill('Customer');
        await p.locator('#input-email').fill(this.email);
        await p.locator('#input-password').fill(this.password);
        await p.locator('input[name="agree"]').check();
        this.guard();
        await expect(form.locator('#input-email')).toHaveValue(this.email);
        await expect(form.locator('input[name="agree"]')).toBeChecked();
        const diagnostics: Record<string, unknown> = { browser: this.info.project.name };
        try {
            // Observe this submission only. Never log request data or session URLs.
            const [response] = await Promise.all([
                p.waitForResponse(r => {
                    const u = new URL(r.url());
                    return u.origin === origin && r.request().method() === 'POST'
                        && u.searchParams.get('route') === 'account/register.register';
                }, { timeout: 20000 }),
                form.getByRole('button',{ name:'Continue', exact:true }).click()
            ]);
            diagnostics.status = response.status();
            const reply = await response.json().catch(() => null);
            if (typeof reply?.redirect === 'string') {
                diagnostics.redirectRoute = new URL(reply.redirect, origin).searchParams.get('route');
            }
            if (reply?.error) {
                diagnostics.errorFields = typeof reply.error === 'object' ? Object.keys(reply.error) : ['general'];
            }
            expect(response.ok(), 'Registration POST status ' + response.status()).toBeTruthy();
            await expect(p.getByRole('heading',{name:/Your Account Has Been Created/i})).toBeVisible();
        } catch (error) {
            diagnostics.finalRoute = new URL(p.url()).searchParams.get('route');
            diagnostics.invalidFields = await p.locator('#form-register .is-invalid').evaluateAll(
                fields => fields.map(el => el.id || el.tagName)
            ).catch(() => []);
            const details = JSON.stringify(diagnostics);
            console.error('Registration diagnostic ' + details);
            await this.info.attach('registration-diagnostic.json', {
                body: details, contentType: 'application/json'
            });
            throw error;
        }
        await this.evidence('Account created');
        await this.logout();
    }

    async logout() {
        await this.open('account/logout');
        await expect(this.page.getByRole('heading',{name:/Account Logout/i})).toBeVisible();
    }

    async login() {
        const p = this.page;
        await this.open('account/login');
        // WebKit readiness v1
        await expect(p.locator('#page-preloader.active')).toBeHidden();
        const form = p.locator('#form-login');
        await expect(form).toBeVisible();
        const action = new URL(await form.getAttribute('action') || '', p.url());
        expect(action.origin).toBe(origin);
        expect(action.searchParams.get('route')).toBe('account/login.login');
        await form.locator('#input-email').fill(this.email);
        await form.locator('#input-password').fill(this.password);
        this.guard();
        const [response] = await Promise.all([
            p.waitForResponse(r => {
                const url = new URL(r.url());
                return r.request().method() === 'POST' && url.origin === origin
                    && url.searchParams.get('route') === 'account/login.login';
            }, {timeout: 30000}),
            form.getByRole('button',{name:'Login',exact:true}).click()
        ]);
        const status = response.status();
        expect(status, 'Login POST status').toBeLessThan(400);
        const reply = await response.json().catch(() => null);
        if (reply?.error) throw new Error('Login rejected by the site. Check the login form alert.');
        await expect.poll(() => {
            const url = new URL(p.url());
            return [url.origin, url.searchParams.get('route')];
        }, {timeout: 30000, message: 'Account page after login POST ' + status})
            .toEqual([origin, 'account/account']);
        await expect(p).toHaveTitle(/My Account/i);
        const history = p.locator('a[href*="route=account/order"][href*="customer_token="]').first();
        if (await history.count()) this.orderLink = await history.getAttribute('href') || '';
    }

    // The account menu links carry the current customer token.
    private async accountLink(route: string) {
        const link = this.page.locator('a[href*="route=account/' + route + '"]').filter({visible:true});
        const tokenLink = this.page.locator('a[href*="route=account/' + route + '"][href*="customer_token="]');
        const href = route === 'order' && this.orderLink
            ? this.orderLink
            : await (await tokenLink.count() ? tokenLink : link).first().getAttribute('href');
        if (!href) throw new Error('Missing account link: ' + route);
        const url = new URL(href,this.page.url());
        expect(url.origin).toBe(origin);
        await this.page.goto(url.href, {waitUntil:'domcontentloaded'});
        await expect(this.page).toHaveURL(u=>u.searchParams.get('route')==='account/'+route);
    }

    private async address(prefix: string, omitCity: boolean) {
        const field = (key: string) => this.page.locator('#input-' + prefix + key);
        await field('firstname').fill('Test');
        await field('lastname').fill('Customer');
        await field('address-1').fill(street);
        await field('city').fill(omitCity ? '' : 'London');
        await field('postcode').fill('SW1A 1AA');
        const country = field('country');
        if (await country.inputValue() !== '222') await country.selectOption({label:'United Kingdom'});
        await field('zone').selectOption({label:'Greater London'});
    }

    async saveAddress() {
        const p = this.page;
        await this.accountLink('address');
        await p.getByRole('link',{name:/New Address/i}).first().click();
        await this.address('',false);
        await p.getByRole('button',{name:'Continue',exact:true}).click();
        await expect(p.locator('#content')).toContainText(street);
        await this.evidence('Address book after saving');
    }

    async addPhone(category = false) {
        const p = this.page;
        if (category) {
            await this.open('product/category&path=24');
            await expect(p.getByRole('heading',{name:/Phones.*PDAs/i}).first()).toBeVisible();
        } else {
            await p.goto(origin, {waitUntil:'domcontentloaded'});
            await p.locator('input[name="search"]:visible').first().fill('iPhone');
            await p.locator('.pg-search-btn:visible').first().click();
            await expect(p).toHaveURL(url => url.searchParams.get('route') === 'product/search' && url.searchParams.get('search') === 'iPhone');
        }
        const phone = category
            ? p.locator('#product-list h4 a').filter({hasText:/^iPhone$/i})
            : p.locator('a[href*="product_id=55"]').filter({visible:true,hasText:/iPhone/i});
        await phone.first().click();
        await expect(p.locator('#input-product-id')).toHaveValue(category ? '40' : '55');
        await expect(p.getByRole('heading',{name:'iPhone',exact:true}).first()).toBeVisible();
        await expect(p.getByText(/In Stock/i).first()).toBeVisible();
        await p.locator('#input-quantity').fill('1');
        this.guard();
        await p.locator('#button-cart').click();
        await expect(p.getByText(/Success: You have added iPhone to your shopping cart/i).first()).toBeVisible();
        await this.open('checkout/cart');
        await this.verifyCart();
    }

    private async verifyCart() {
        const p = this.page;
        const row = p.locator('tr').filter({hasText:/iPhone/i,has:p.locator('input[name="quantity"]')});
        await expect(row).toHaveCount(1);
        await expect(row.locator('input[name="quantity"]')).toHaveValue('1');
        const cells = row.locator('td');
        // Firefox can expose the quantity input before the price is painted.
        await expect(p.locator('#page-preloader.active')).toBeHidden();
        const unitPriceCell = cells.nth(3);
        await expect(unitPriceCell).toBeVisible();
        await expect(unitPriceCell, 'Visible USD unit price').toHaveText(
            /^\s*\$\d+\.\d{2}\s*$/, {useInnerText: true}
        );
        const price = (await unitPriceCell.innerText()).trim();
        expect(price).toMatch(/^\$\d+\.\d{2}$/);
        if (!this.unit) this.unit = price;
        expect(price).toBe(this.unit);
        await expect(cells.nth(4)).toBeVisible();
        await expect(cells.nth(4)).toHaveText(this.unit, {useInnerText: true});
        await this.evidence('Cart with one iPhone');
    }

    async checkPersistence() {
        const p = this.page;
        await this.logout();
        await this.login();
        await this.open('checkout/cart');
        await expect(p.locator('input[name="quantity"]:visible').first()
            .or(p.getByText(/shopping cart is empty/i).first()).first()).toBeVisible();
        if (await p.getByText(/shopping cart is empty/i).first().isVisible()) {
            await this.evidence('Empty cart after login');
            this.info.annotations.push({type:'Persistence',description:'Empty on re-login. Restored item for checkout.'});
            expect.soft(process.env.CART_PERSISTENCE, 'Empty cart after login. Verify expected persistence policy.').toBe('clear');
            await this.addPhone();
        } else {
            expect.soft(process.env.CART_PERSISTENCE, 'Cart retained after login').not.toBe('clear');
            await this.verifyCart();
            await this.evidence('Cart retained after login');
        }
    }

    async checkoutAddress(mode: 'new' | 'invalid' | 'saved') {
        const p = this.page;
        await this.open('checkout/checkout');
        const saved = p.locator('#input-shipping-address');
        if (mode === 'saved') {
            await p.locator('#input-shipping-existing').check();
            const option = saved.locator('option').filter({hasText:street});
            await expect(option).toHaveCount(1);
            const id = await option.getAttribute('value');
            if (!id) throw new Error('Missing saved address ID');
            if (await saved.inputValue() !== id) {
                await Promise.all([
                    p.waitForResponse(r=>r.url().includes('shipping_address.address') && r.ok()),
                    saved.selectOption(id)
                ]);
            }
        } else {
            await this.address('shipping-', mode === 'invalid');
            const submit = p.locator('#button-shipping-address');
            if (mode === 'invalid') {
                await submit.click();
                const error = p.locator('#error-shipping-city');
                await expect(error).toBeVisible();
                await expect(error).toContainText(/city/i);
                await expect(p.getByRole('button',{name:'Confirm Order'})).toBeDisabled();
                await this.evidence('City required');
                await p.locator('#input-shipping-city').fill('London');
            }
            await submit.click();
        }
        await expect(saved.locator('option:checked')).toContainText(street);
        await this.evidence('Selected address');
    }

    async confirmDemoOrder() {
        const p = this.page;
        this.guard();
        await p.locator('#button-shipping-methods').click();
        await p.locator('input[type=radio][value="flat.flat"]').check();
        await p.locator('#button-shipping-method').click();
        await expect(p.locator('#input-shipping-code')).toHaveValue('flat.flat');
        const review = p.locator('#checkout-confirm');
        await expect(review).toContainText('Flat Shipping Rate');
        await p.locator('#button-payment-methods').click();
        await p.locator('input[type=radio][value="cod.cod"]').check();
        await p.locator('#button-payment-method').click();
        await expect(p.locator('#input-payment-code')).toHaveValue('cod.cod');
        await expect(p.locator('#input-payment-method')).toHaveValue(/cash on delivery/i);
        await expect(review.locator('#button-confirm')).toBeEnabled();
        await expect(review.getByRole('link',{name:'iPhone',exact:true}).last()).toBeVisible();
        await expect(review.locator('span.rounded-pill')).toHaveText('1');
        await expect(review.locator('.h5')).toHaveText(this.unit);
        const cents = (s:string) => {
            expect(s.trim()).toMatch(/^\$\d+\.\d{2}$/);
            return Number(s.trim().replace(/[$.]/g,''));
        };
        const amounts = await review.locator('tbody tr td:last-child').allInnerTexts();
        const charges = amounts.filter(s => s.trim().length > 0);
        expect(charges.length).toBeGreaterThanOrEqual(2);
        this.orderTotal = (await review.locator('tfoot td:last-child').innerText()).trim();
        expect(cents(this.orderTotal)).toBe(charges.reduce((sum,s)=>sum+cents(s),0));
        await this.evidence('Review before demo confirmation');
        this.guard();
        await expect(p).toHaveURL(u=>u.origin===origin && u.searchParams.get('route')==='checkout/checkout');
        await expect(p.locator('#input-payment-code')).toHaveValue('cod.cod');
        await review.locator('#button-confirm').click();
        await expect(p.getByRole('heading',{name:/your order has been placed/i})).toBeVisible();
        await this.evidence('Demo order success');
    }

    async verifyHistory() {
        const p = this.page;
        // Each customer has exactly one order, so a previous customer's order cannot match.
        await this.accountLink('order');
        const link = p.locator('#content a[href*="order_id="][href*="account/order.info"]');
        await expect(link).toHaveCount(1);
        const ref = new URL((await link.getAttribute('href'))!,origin).searchParams.get('order_id');
        expect(ref).toMatch(/^\d+$/);
        this.info.annotations.push({type:'Demo order',description:String(ref)});
        await link.click();
        await expect(p).toHaveURL(u=>u.searchParams.get('order_id')===ref);
        const content = p.locator('#content');
        const product = content.locator('tr').filter({hasText:'iPhone'}).last();
        await expect(product.getByRole('cell',{name:'1',exact:true})).toBeVisible();
        await expect(content).toContainText(street);
        const total = content.locator('tr').filter({has: p.getByText(/^Total:?$/i)}).last();
        await expect(total.locator('td').filter({ hasText: /[$]/ })).toHaveText(this.orderTotal);
        await this.evidence('Order history details');
    }
}


