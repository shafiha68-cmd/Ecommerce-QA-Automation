# iPhone row total differs from the cart total after a quantity update

Observed on 23 December 2026 in the LambdaTest e-commerce playground, Chrome, USD. Status is open for pricing-rule confirmation. This draft has not been submitted to a tracker.

Start with an empty cart. Search for iPhone, select product 55 and add one unit. Open the cart. Update quantity to 2, reload and compare the product row with the tax breakdown. Repeat with 3 units. Do not place an order.

| Quantity | Unit × quantity | Row | Subtotal | Eco Tax | VAT | Grand total |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 123.20 | 123.20 | 101.00 | 2.00 | 20.20 | 123.20 |
| 2 | 246.40 | 244.40 | 202.00 | 4.00 | 40.40 | 246.40 |
| 3 | 369.60 | 365.60 | 303.00 | 6.00 | 60.60 | 369.60 |

Expected under the displayed unit-price rule with no discount, the row should equal the displayed unit price multiplied by quantity. The two-unit difference survived reload. The row appears to include the fixed Eco Tax once per line, while the summary includes it per unit. Confirm the intended tax presentation with the product owner. This evidence establishes a display inconsistency. Payment was never tested.

The replacement spec covers quantities 1 and 2, including reload and removal. Open the Playwright HTML report for screenshots 05–07 and the corresponding JSON attachments. Amounts in JSON are integer cents. A lineDifferenceCents of -200 means the row is $2.00 below expectation. The checks before and after reload can report the same defect twice per browser. The spec stays red while this discrepancy persists.
