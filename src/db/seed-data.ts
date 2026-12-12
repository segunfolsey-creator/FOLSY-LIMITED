/* Demo catalogue used by `npm run db:seed`. Replace freely from the admin dashboard. */

const U = (id: string) => `https://images.unsplash.com/photo-${id}`;
/** Main shot + a zoomed detail crop of the same photo (Unsplash focal-point crop). */
const shots = (id: string, alt: string, fy = 0.45) => [
  { url: `${U(id)}?auto=format&fit=crop&w=1200&h=1500&q=80`, alt },
  {
    url: `${U(id)}?auto=format&fit=crop&w=1200&h=1500&q=80&crop=focalpoint&fp-x=0.5&fp-y=${fy}&fp-z=2`,
    alt: `${alt} — detail`,
  },
];

export const categories = [
  { slug: 'women', name: 'Women', description: 'Dresses, tailoring, knits and everyday pieces.', image: U('1612336307429-8a898d10e223') + '?auto=format&fit=crop&w=900&h=1200&q=80', sortOrder: 1 },
  { slug: 'men', name: 'Men', description: 'Suiting, shirts, outerwear and denim.', image: U('1617137968427-85924c800a22') + '?auto=format&fit=crop&w=900&h=1200&q=80', sortOrder: 2 },
  { slug: 'shoes', name: 'Shoes', description: 'Heels, boots and sneakers.', image: U('1543163521-1bf539c55dd2') + '?auto=format&fit=crop&w=900&h=1200&q=80', sortOrder: 3 },
  { slug: 'bags', name: 'Bags', description: 'Top-handles, shoulder bags and clutches.', image: U('1584917865442-de89df76afd3') + '?auto=format&fit=crop&w=900&h=1200&q=80', sortOrder: 4 },
  { slug: 'accessories', name: 'Accessories', description: 'Eyewear, jewellery and watches.', image: U('1511499767150-a48a237f0083') + '?auto=format&fit=crop&w=900&h=1200&q=80', sortOrder: 5 },
  { slug: 'kids', name: 'Kids', description: 'Play-ready sets and occasion wear, ages 2–9.', image: U('1519238263530-99bdd11df2ea') + '?auto=format&fit=crop&w=900&h=1200&q=80', sortOrder: 6 },
] as const;

type Seed = {
  name: string;
  category: (typeof categories)[number]['slug'];
  brand: string;
  price: number;
  compareAt?: number;
  /** Hours from seeding until the flash deal ends. */
  flashHours?: number;
  photo: string;
  focusY?: number;
  colors: [string, string][];
  sizes?: string[];
  featured?: boolean;
  sold?: number;
  tags?: string[];
  description: string;
  details: string[];
};

const APPAREL = ['XS', 'S', 'M', 'L', 'XL'];
const SHOES = ['37', '38', '39', '40', '41', '42', '43'];
const KIDS = ['2–3Y', '4–5Y', '6–7Y', '8–9Y'];
const ONE = ['One size'];

export const products: Seed[] = [
  // Women
  { name: 'Crochet Fringe Poncho', category: 'women', brand: 'Ọ̀nà Studio', price: 24500, photo: '1434389677669-e08b4cac3105', colors: [['Ecru', '#EDE4D3']], sizes: ['S/M', 'L/XL'], featured: true, sold: 64, tags: ['knit', 'beach', 'layering'], description: 'An open-stitch cotton poncho with a hand-knotted fringe hem. Throw it over a swimsuit or a slip dress when the evening breeze comes in off the lagoon.', details: ['100% cotton', 'Relaxed, one-piece fit', 'Hand wash cold, dry flat'] },
  { name: 'Off-Shoulder Ruffle Mini Dress', category: 'women', brand: 'Marina & Co', price: 31000, compareAt: 39000, flashHours: 30, photo: '1515372039744-b8f02a3ae446', colors: [['White', '#F7F7F5']], sizes: APPAREL, featured: true, sold: 141, tags: ['dress', 'occasion', 'summer'], description: 'Tiered cotton voile with an elasticated off-shoulder neckline that stays put. Fully lined, so it is never see-through in daylight.', details: ['Cotton voile, cotton lining', 'Elasticated neckline and waist', 'Length: 82 cm in size M'] },
  { name: 'Floral Wrap Midi Dress', category: 'women', brand: 'Marina & Co', price: 22400, compareAt: 28000, photo: '1496747611176-843222e1e57c', colors: [['Ivory floral', '#E9E1D6']], sizes: APPAREL, sold: 88, tags: ['dress', 'floral', 'wrap'], description: 'A true wrap dress in fluid crepe that ties at the side, so you set the fit. The print is placed by hand on each panel.', details: ['Viscose crepe', 'Adjustable side tie', 'Machine wash 30°'] },
  { name: 'Gathered Floral Blouse', category: 'women', brand: 'Ọ̀nà Studio', price: 19500, photo: '1581044777550-4cfa60707c03', colors: [['Blush print', '#EBC9CF']], sizes: APPAREL, sold: 37, tags: ['top', 'floral'], description: 'Voluminous balloon sleeves and a gathered yoke, cut from a crisp floral cotton that holds its shape all day.', details: ['100% cotton poplin', 'Button cuffs', 'Relaxed fit'] },
  { name: 'Striped Poplin Shirt', category: 'women', brand: 'Folsey Essentials', price: 16000, photo: '1583496661160-fb5886a0aaaa', colors: [['Navy stripe', '#2B3350']], sizes: APPAREL, sold: 102, tags: ['shirt', 'workwear'], description: 'The shirt you reach for every week: fine-stripe poplin, a soft collar and a length that tucks in neatly.', details: ['100% cotton', 'Regular fit', 'Mother-of-pearl effect buttons'] },
  { name: 'High-Slit Evening Gown', category: 'women', brand: 'Ikoyi Atelier', price: 68000, photo: '1612336307429-8a898d10e223', focusY: 0.35, colors: [['Ruby', '#B3152B']], sizes: APPAREL, featured: true, sold: 23, tags: ['occasion', 'gown', 'wedding guest'], description: 'Floor-length satin crepe with a structured bodice, long sleeves and a thigh-high slit that moves when you walk.', details: ['Satin-back crepe', 'Concealed back zip', 'Dry clean only'] },
  { name: 'Ruffle Placket Wool Coat', category: 'women', brand: 'Ikoyi Atelier', price: 74000, photo: '1554412933-514a83d2f3c8', colors: [['Black', '#151515']], sizes: APPAREL, sold: 12, tags: ['coat', 'outerwear', 'travel'], description: 'A slim wool-blend coat with a ruffled placket and covered buttons — made for harmattan mornings and trips abroad.', details: ['70% wool, 30% polyamide', 'Fully lined', 'Dry clean only'] },
  { name: 'Tapered Cuff Trousers', category: 'women', brand: 'Folsey Essentials', price: 22000, photo: '1594633312681-425c7b97ccd1', focusY: 0.6, colors: [['Blush', '#D9B2A5']], sizes: APPAREL, sold: 58, tags: ['trousers', 'workwear'], description: 'High-rise, pleated and gathered at the ankle. Polished enough for the office, easy enough for Sunday.', details: ['Polyester twill with stretch', 'Elasticated cuffs', 'Side pockets'] },
  { name: 'Two-Piece Fleece Tracksuit', category: 'women', brand: 'Danfo Sport', price: 35000, compareAt: 42000, flashHours: 30, photo: '1515886657613-9f3515b0c78f', colors: [['Marigold', '#F2B705']], sizes: APPAREL, featured: true, sold: 176, tags: ['loungewear', 'set', 'sport'], description: 'Cropped hoodie and jogger in heavyweight brushed fleece. Sold as a set; the colour is the point.', details: ['80% cotton, 20% polyester', 'Brushed interior', 'Machine wash 30°'] },
  { name: 'Wide-Leg Striped Trousers', category: 'women', brand: 'Ọ̀nà Studio', price: 21000, photo: '1509631179647-0177331693ae', focusY: 0.65, colors: [['Black/white', '#222222']], sizes: APPAREL, sold: 41, tags: ['trousers', 'stripes'], description: 'Graphic vertical stripes in a fluid, full-length wide leg. Pair with a fitted top and a heel.', details: ['Viscose blend', 'High waist with side zip', 'Machine wash 30°'] },
  { name: 'Peace Graphic Tee', category: 'women', brand: 'Danfo Sport', price: 9500, photo: '1503342217505-b0a15ec3261c', colors: [['Black', '#141414']], sizes: APPAREL, sold: 213, tags: ['tee', 'graphic'], description: 'A soft, boxy cotton tee with a hand-drawn front print that will not crack in the wash.', details: ['100% combed cotton, 200 gsm', 'Boxy fit', 'Machine wash inside out'] },
  { name: 'Belted Denim Trench', category: 'women', brand: 'Marina & Co', price: 46000, photo: '1539109136881-3be0616acf4b', colors: [['Light wash', '#9DB4CF']], sizes: APPAREL, sold: 19, tags: ['outerwear', 'denim'], description: 'The trench, reworked in washed denim. Storm flap, belted waist and deep pockets.', details: ['100% cotton denim', 'Removable belt', 'Machine wash cold'] },
  { name: 'Double-Breasted Wool Coat', category: 'women', brand: 'Ikoyi Atelier', price: 69000, photo: '1483985988355-763728e1935b', colors: [['Burgundy', '#6C1F2B']], sizes: APPAREL, sold: 15, tags: ['coat', 'outerwear', 'travel'], description: 'A sharp-shouldered double-breasted coat in a deep burgundy wool blend.', details: ['Wool blend', 'Fully lined', 'Dry clean only'] },
  { name: 'Check Wool Blazer Coat', category: 'women', brand: 'Ikoyi Atelier', price: 58000, photo: '1485968579580-b6d095142e6e', colors: [['Green check', '#2F4237']], sizes: APPAREL, sold: 9, tags: ['blazer', 'outerwear'], description: 'Longline, softly tailored and cut from a brushed check. Wear it open over denim.', details: ['Wool blend', 'Single-button front', 'Dry clean only'] },

  // Men
  { name: 'Tan Suede-Touch Bomber', category: 'men', brand: 'Folsey Essentials', price: 42000, photo: '1591047139829-d91aecb6caea', colors: [['Tan', '#B8794F']], sizes: APPAREL, featured: true, sold: 77, tags: ['jacket', 'outerwear'], description: 'A clean bomber in a peached fabric that feels like suede without the upkeep. Ribbed trims, two-way zip.', details: ['Polyester microsuede', 'Lined body', 'Machine wash 30°'] },
  { name: 'Essential Crew Tee', category: 'men', brand: 'Folsey Essentials', price: 8500, photo: '1521572163474-6864f9cf17ab', colors: [['White', '#FAFAFA'], ['Black', '#151515']], sizes: APPAREL, sold: 402, tags: ['tee', 'basics'], description: 'The heavyweight white tee, perfected: a neck that keeps its shape, a slightly cropped body and no side seams.', details: ['100% organic cotton, 220 gsm', 'Tubular knit, no side seams', 'Pre-shrunk'] },
  { name: 'Navy Tailored Suit', category: 'men', brand: 'Ikoyi Tailoring', price: 145000, photo: '1617137968427-85924c800a22', colors: [['Navy', '#1E2A4A']], sizes: ['46', '48', '50', '52', '54'], featured: true, sold: 31, tags: ['suit', 'wedding', 'workwear'], description: 'Half-canvassed two-piece in a lightweight tropical wool made for Lagos heat. Trousers come unhemmed for free alterations in-store.', details: ['Super 110s tropical wool', 'Half-canvas construction', 'Includes jacket and trousers'] },
  { name: 'Unstructured Camel Blazer', category: 'men', brand: 'Ikoyi Tailoring', price: 64000, photo: '1552374196-1ab2a1c593e8', colors: [['Camel', '#B48A60']], sizes: ['46', '48', '50', '52', '54'], sold: 22, tags: ['blazer'], description: 'No shoulder pads, no lining, no stiffness. A blazer that wears like a cardigan.', details: ['Linen-cotton blend', 'Patch pockets', 'Dry clean'] },
  { name: 'Oxford Button-Down Shirt', category: 'men', brand: 'Folsey Essentials', price: 18500, photo: '1620012253295-c15cc3e65df4', colors: [['Sky blue', '#A9C6E8'], ['White', '#F6F6F4']], sizes: APPAREL, sold: 167, tags: ['shirt', 'workwear'], description: 'A soft Oxford cloth shirt with a button-down collar that rolls just right.', details: ['100% cotton Oxford', 'Regular fit', 'Machine wash 40°'] },
  { name: 'Spotted Chambray Shirt', category: 'men', brand: 'Marina & Co', price: 17000, photo: '1596755094514-f87e34085b2c', colors: [['Indigo', '#3E5A84']], sizes: APPAREL, sold: 44, tags: ['shirt'], description: 'Indigo chambray with a tiny printed spot. Light enough for midday, smart enough for dinner.', details: ['100% cotton chambray', 'Curved hem', 'Machine wash 30°'] },
  { name: 'Slim Stretch Chinos', category: 'men', brand: 'Folsey Essentials', price: 23000, photo: '1473966968600-fa801b869a1a', focusY: 0.6, colors: [['Khaki', '#B59E77']], sizes: ['30', '32', '34', '36', '38'], sold: 121, tags: ['trousers'], description: 'Slim through the thigh with a tapered leg and just enough stretch to sit comfortably all day.', details: ['98% cotton, 2% elastane', 'Slim fit', 'Machine wash 30°'] },
  { name: 'Straight Raw Denim Jeans', category: 'men', brand: 'Marina & Co', price: 27000, photo: '1624378439575-d8705ad7ae80', colors: [['Rinse', '#22293A']], sizes: ['30', '32', '34', '36', '38'], sold: 73, tags: ['denim', 'jeans'], description: 'Rigid 13.5 oz denim, straight leg. Wear them in and they become yours.', details: ['100% cotton, 13.5 oz', 'Straight fit', 'Wash rarely, inside out'] },
  { name: 'Leather Biker Jacket', category: 'men', brand: 'Lekki Leather', price: 89000, photo: '1551028719-00167b16eac5', colors: [['Black', '#121212']], sizes: APPAREL, featured: true, sold: 18, tags: ['leather', 'jacket', 'outerwear'], description: 'Full-grain lambskin, asymmetric zip and quilted shoulders. It will look better in five years.', details: ['Full-grain lamb leather', 'Cotton lining', 'Specialist leather clean'] },
  { name: 'Belted Leather Jacket', category: 'men', brand: 'Lekki Leather', price: 92000, photo: '1487222477894-8943e31ef7b2', colors: [['Cognac', '#7A3E2B']], sizes: APPAREL, sold: 11, tags: ['leather', 'jacket'], description: 'A wide-lapel cognac leather jacket with a self belt — a statement worth the investment.', details: ['Lamb leather', 'Satin lining', 'Specialist leather clean'] },
  { name: 'Suede Trucker Jacket', category: 'men', brand: 'Lekki Leather', price: 57000, compareAt: 71000, photo: '1617114919297-3c8ddb01f599', colors: [['Rust', '#9C5A32']], sizes: APPAREL, sold: 26, tags: ['jacket', 'suede'], description: 'Classic trucker lines in soft goat suede with tonal stitching.', details: ['Goat suede', 'Chest flap pockets', 'Specialist clean'] },
  { name: 'Everyday Shirt 3-Pack', category: 'men', brand: 'Folsey Essentials', price: 45000, compareAt: 55500, photo: '1602810318383-e386cc2a3ccf', colors: [['Mixed', '#5B4B5A']], sizes: APPAREL, sold: 54, tags: ['shirt', 'bundle', 'workwear'], description: 'Grey, white and plum — three non-iron poplin shirts to cover the working week.', details: ['Cotton poplin, easy-iron finish', 'Regular fit', 'Machine wash 40°'] },

  // Shoes
  { name: 'Navy Suede Pumps', category: 'shoes', brand: 'Ikoyi Atelier', price: 38000, photo: '1515347619252-60a4bf4fff4f', colors: [['Navy', '#22304F']], sizes: SHOES, featured: true, sold: 49, tags: ['heels', 'workwear'], description: 'A 9 cm stiletto in velvety suede with a cushioned insole you will thank us for at 9 pm.', details: ['Kid suede upper', 'Padded leather insole', '9 cm heel'] },
  { name: 'Floral Print Stilettos', category: 'shoes', brand: 'Marina & Co', price: 41000, photo: '1543163521-1bf539c55dd2', colors: [['Blue floral', '#2F6DB5']], sizes: SHOES, sold: 21, tags: ['heels', 'occasion'], description: 'Pointed-toe stilettos covered in a saturated floral satin. The shoe everyone asks about.', details: ['Printed satin upper', 'Leather sole', '10 cm heel'] },
  { name: 'Chunky Runner Sneakers', category: 'shoes', brand: 'Danfo Sport', price: 36000, compareAt: 45000, flashHours: 30, photo: '1560769629-975ec94e6a86', colors: [['Multi', '#D24B3A']], sizes: SHOES, sold: 133, tags: ['sneakers'], description: 'Layered mesh and suede on a sculpted foam sole. Built for long days on your feet.', details: ['Mesh and suede upper', 'EVA foam midsole', 'Removable insole'] },
  { name: 'Leather Lace-Up Boots', category: 'shoes', brand: 'Lekki Leather', price: 54000, photo: '1608256246200-53e635b5b65f', colors: [['Dark brown', '#3A2518']], sizes: ['40', '41', '42', '43', '44', '45'], sold: 38, tags: ['boots', 'leather'], description: 'Goodyear-welted ankle boots in waxed leather that can be resoled again and again.', details: ['Waxed calf leather', 'Goodyear welt', 'Rubber lug sole'] },

  // Bags
  { name: 'Chevron Shoulder Bag', category: 'bags', brand: 'Ọ̀nà Studio', price: 33000, photo: '1566150905458-1bf1fc113f0d', colors: [['Blush', '#E8B7BD']], sizes: ONE, sold: 47, tags: ['shoulder bag'], description: 'A structured flap bag with a hand-painted chevron and a fine chain strap.', details: ['Smooth vegan leather', 'Magnetic flap', '24 × 16 × 7 cm'] },
  { name: 'Croc-Embossed Mini Bag', category: 'bags', brand: 'Lekki Leather', price: 39000, photo: '1575032617751-6ddec2089882', colors: [['Oxblood', '#5D1A1F']], sizes: ONE, featured: true, sold: 35, tags: ['mini bag', 'leather'], description: 'Glossy croc-embossed leather, a gold turn-lock and room for the essentials.', details: ['Embossed cow leather', 'Detachable strap', '18 × 15 × 6 cm'] },
  { name: 'Coral Top-Handle Bag', category: 'bags', brand: 'Ikoyi Atelier', price: 62000, compareAt: 76000, photo: '1584917865442-de89df76afd3', colors: [['Coral', '#D2462E']], sizes: ONE, sold: 28, tags: ['top handle', 'leather'], description: 'A sculpted top-handle in saffiano leather with a polished lock — office to evening.', details: ['Saffiano leather', 'Suede lining', '27 × 21 × 11 cm'] },
  { name: 'Woven Basket Bag', category: 'bags', brand: 'Ọ̀nà Studio', price: 48000, photo: '1590874103328-eac38a683ce7', colors: [['Natural', '#D49A66']], sizes: ONE, sold: 33, tags: ['basket', 'summer'], description: 'Hand-woven by artisans in Oyo, with a leather flap and top handle.', details: ['Hand-woven raffia, leather trim', 'Cotton lining', 'Made in Nigeria'] },
  { name: 'Botanical Print Bag', category: 'bags', brand: 'Marina & Co', price: 52000, photo: '1591561954555-607968c989ab', colors: [['Multi', '#C79A5A']], sizes: ONE, sold: 14, tags: ['shoulder bag', 'print'], description: 'A tapestry-woven botanical print set against a gold hardware clasp.', details: ['Jacquard and leather', 'Chain-and-leather strap', '25 × 18 × 8 cm'] },

  // Accessories
  { name: 'Round Metal Sunglasses', category: 'accessories', brand: 'Folsey Essentials', price: 14000, photo: '1511499767150-a48a237f0083', colors: [['Gold/green', '#B8963D']], sizes: ONE, featured: true, sold: 188, tags: ['sunglasses'], description: 'Featherweight metal frames with polarised green lenses and full UV400 protection.', details: ['Stainless steel frame', 'Polarised UV400 lenses', 'Includes hard case'] },
  { name: 'Classic Square Sunglasses', category: 'accessories', brand: 'Folsey Essentials', price: 12500, photo: '1572635196237-14b3f281503f', colors: [['Black', '#111111']], sizes: ONE, sold: 155, tags: ['sunglasses'], description: 'Bold acetate frames in gloss black. Timeless, flattering on everyone.', details: ['Acetate frame', 'UV400 lenses', 'Includes soft pouch'] },
  { name: 'Freshwater Pearl Necklace', category: 'accessories', brand: 'Ikoyi Atelier', price: 26000, photo: '1515562141207-7a88fb7ce338', colors: [['Pearl', '#EEE8DF']], sizes: ['40 cm', '45 cm'], sold: 52, tags: ['jewellery', 'gift'], description: 'Hand-knotted freshwater pearls with a gold-plated clasp. Arrives gift-boxed.', details: ['Freshwater pearls, 6–7 mm', '18k gold-plated clasp', 'Gift box included'] },
  { name: 'Leather Strap Watch', category: 'accessories', brand: 'Lekki Leather', price: 34000, photo: '1507680434567-5739c80be1ac', colors: [['Black', '#1A1A1A']], sizes: ONE, sold: 40, tags: ['watch', 'gift'], description: 'A minimal 38 mm dial on a vegetable-tanned leather strap.', details: ['Japanese quartz movement', '38 mm stainless case', '3 ATM water resistance'] },
  { name: 'Soft-Touch Sport Watch', category: 'accessories', brand: 'Danfo Sport', price: 29000, photo: '1523275335684-37898b6baf30', colors: [['White', '#ECECEC']], sizes: ONE, sold: 61, tags: ['watch'], description: 'A matte silicone watch that shrugs off sweat, rain and the pool.', details: ['Silicone strap', '5 ATM water resistance', 'Luminous hands'] },

  // Kids
  { name: 'Cardigan & Bow Tie Set', category: 'kids', brand: 'Kòkó Kids', price: 17500, photo: '1519238263530-99bdd11df2ea', colors: [['Navy', '#20304F']], sizes: KIDS, featured: true, sold: 66, tags: ['occasion', 'set'], description: 'A soft knit cardigan with a clip-on bow tie, for weddings, naming ceremonies and Sunday best.', details: ['Cotton knit', 'Clip-on bow tie', 'Machine wash 30°'] },
  { name: 'Graphic Raglan Tee', category: 'kids', brand: 'Kòkó Kids', price: 7500, photo: '1519278409-1f56fdda7fe5', colors: [['Grey/navy', '#8D939C']], sizes: KIDS, sold: 98, tags: ['tee'], description: 'Contrast-sleeve raglan in brushed cotton, tough enough for the playground.', details: ['100% cotton', 'Reinforced neck', 'Machine wash 40°'] },
  { name: 'Polka Dot Smock Top', category: 'kids', brand: 'Kòkó Kids', price: 12000, compareAt: 15000, photo: '1518831959646-742c3a14ebf7', colors: [['White/black', '#F1F1F1']], sizes: KIDS, sold: 39, tags: ['top', 'dots'], description: 'A swingy smock top with puffed sleeves and an easy pull-on fit.', details: ['Cotton poplin', 'Elasticated cuffs', 'Machine wash 30°'] },
  { name: 'Henley & Tee Two-Pack', category: 'kids', brand: 'Kòkó Kids', price: 13500, photo: '1503944583220-79d8926ad5e2', colors: [['Oat/grey', '#D8CEBD']], sizes: KIDS, sold: 57, tags: ['tee', 'bundle'], description: 'One waffle henley, one printed tee — the everyday pair for school runs and weekends.', details: ['100% cotton', 'Two pieces', 'Machine wash 40°'] },
  { name: 'Baby Tee Gift Set', category: 'kids', brand: 'Kòkó Kids', price: 11000, photo: '1622290291468-a28f7a7dc6a8', colors: [['White', '#FAFAFA']], sizes: ['0–3M', '3–6M', '6–12M', '12–18M'], sold: 72, tags: ['baby', 'gift'], description: 'A soft organic tee, knitted hat and teddy, boxed and ready to give.', details: ['Organic cotton', 'Three pieces', 'Gift box included'] },
  { name: 'Storytime Pinafore Dress', category: 'kids', brand: 'Kòkó Kids', price: 15000, photo: '1476234251651-f353703a034d', colors: [['Navy', '#2A2F4B']], sizes: KIDS, sold: 24, tags: ['dress'], description: 'A cosy pinafore with an embroidered pony motif over a soft jersey top.', details: ['Cotton blend', 'Two pieces', 'Machine wash 30°'] },
];

export { slugify } from '@/lib/slug';

export function productImages(p: Seed) {
  return shots(p.photo, p.name, p.focusY);
}

export const coupons = [
  { code: 'WELCOME10', description: '10% off your first order', type: 'percent' as const, value: 10, minSubtotal: 15000 },
  { code: 'FREESHIP', description: 'Free standard delivery', type: 'free_shipping' as const, value: 0, minSubtotal: 0 },
  { code: 'LAGOS5K', description: '₦5,000 off orders over ₦60,000', type: 'fixed' as const, value: 5000, minSubtotal: 60000 },
];

export const reviewers = [
  { name: 'Adaeze O.', email: 'adaeze@example.test' },
  { name: 'Tunde B.', email: 'tunde@example.test' },
  { name: 'Ifeoma K.', email: 'ifeoma@example.test' },
  { name: 'Seun A.', email: 'seun@example.test' },
];

export const reviewTemplates = [
  { rating: 5, title: 'Better than the photos', body: 'The fabric is heavier than I expected and the finishing is clean. Delivered to Yaba in two days.', fit: 'True to size' },
  { rating: 4, title: 'Lovely, size up if between', body: 'Beautiful colour and well made. It runs a touch small across the shoulders, so I exchanged for the next size — the exchange was easy.', fit: 'Runs small' },
  { rating: 5, title: 'Wore it to a wedding', body: 'Got so many compliments. Packaging was neat and the rider called before arriving.', fit: 'True to size' },
  { rating: 4, title: 'Good everyday piece', body: 'Washes well and kept its shape. Would buy another colour.', fit: 'True to size' },
  { rating: 3, title: 'Nice but slightly different shade', body: 'Quality is good, but the colour is a little darker in person than on my screen.', fit: 'True to size' },
];
