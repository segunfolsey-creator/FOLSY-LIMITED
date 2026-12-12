---
inclusion: always
---

# Product

FOLSEY (Folsey Limited) is a Nigerian fashion e-commerce store selling women's, men's and kids' clothing, shoes, bags and accessories, shipped from Lagos to all 36 states and the FCT.

- Currency is Naira. Prices are stored as **whole naira integers**, never kobo or floats. Format with `formatNaira` from `src/lib/format.ts`.
- Customers pay on delivery or through Flutterwave. Pay on delivery must always keep working, because many Nigerian shoppers prefer it.
- Delivery rules live only in `src/lib/shipping.ts`, and order totals only in `src/lib/pricing.ts`. The client preview and the server both use them; never duplicate the math.
- Copy is plain, direct, sentence case and Nigerian English (colour, jewellery, "bag" not "cart" in UI text). Error messages say what happened and how to fix it.
