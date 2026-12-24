# FOLSY Product Automation Guide for Simon

This guide shows you multiple ways to add products to FOLSY without manually entering each one through the admin interface.

---

## 🚀 Quick Start: Bulk Import (Easiest Method)

### Step 1: Prepare Your Products in Excel/Google Sheets

Create a spreadsheet with these columns:

| Name | Description | Brand | Category | Price | Stock | Size | Color | ColorHex | SKU |
|------|-------------|-------|----------|-------|-------|------|-------|----------|-----|
| Classic White Tee | Premium cotton t-shirt | FOLSY | mens-tops | 15000 | 100 | M | White | #FFFFFF | WHT-M-001 |
| Classic White Tee | Premium cotton t-shirt | FOLSY | mens-tops | 15000 | 80 | L | White | #FFFFFF | WHT-L-001 |
| Black Jeans | Slim fit denim jeans | FOLSY | mens-bottoms | 35000 | 50 | 32 | Black | #000000 | BLK-32-001 |

### Step 2: Convert to JSON

Go to: https://www.convertcsv.com/csv-to-json.htm
1. Copy your Excel data
2. Paste into the converter
3. Click "CSV to JSON"
4. Copy the result

### Step 3: Format for FOLSY (Use this template)

```json
[
  {
    "name": "Classic White T-Shirt",
    "description": "Premium cotton t-shirt with classic fit",
    "brand": "FOLSY",
    "categorySlug": "mens-tops",
    "price": 15000,
    "compareAtPrice": 20000,
    "images": [
      {
        "url": "https://your-image-url.com/image.jpg",
        "alt": "White T-Shirt"
      }
    ],
    "details": ["100% Cotton", "Machine washable", "Classic fit"],
    "tags": ["basic", "casual"],
    "variants": [
      {
        "sku": "WHT-TS-M",
        "size": "M",
        "color": "White",
        "colorHex": "#FFFFFF",
        "stock": 100
      },
      {
        "sku": "WHT-TS-L",
        "size": "L",
        "color": "White",
        "colorHex": "#FFFFFF",
        "stock": 80
      }
    ]
  }
]
```

### Step 4: Import

1. Go to: http://localhost:3005/admin/bulk-import (or https://folsylimited.com/admin/bulk-import)
2. Paste your JSON
3. Click "Import Products"
4. Done! ✅

---

## 📸 Image Automation Options

### Option 1: Use Cloudinary (Recommended)

**Why:** Free tier handles 25,000 images/month, automatic optimization, resizing, CDN

**Setup:**
1. Sign up: https://cloudinary.com/users/register_free
2. Upload images in bulk
3. Get URLs automatically
4. Use URLs in your product JSON

**Cloudinary Features:**
- Auto-resize images for web
- Compress without quality loss
- Add watermarks
- Transform on-the-fly

### Option 2: Use ImgBB (Simpler, Free)

1. Go to: https://imgbb.com/
2. Upload multiple images
3. Copy direct links
4. Use in product import

### Option 3: Local Upload Script

I've created a script that:
- Watches a folder for new images
- Uploads to your server
- Returns URLs automatically

See `scripts/image-uploader.js` below.

---

## 🤖 Automation Workflows

### Workflow 1: WhatsApp → Products

**Use Case:** Simon sends product photo + details via WhatsApp → Auto-create product

**Setup with Zapier (Free tier):**
1. Trigger: New WhatsApp message
2. Parse: Extract product details
3. Action: Call FOLSY bulk import API
4. Result: Product created instantly

**Example WhatsApp message:**
```
Name: Blue Denim Jacket
Price: 45000
Size: M, L, XL
Stock: 50
Category: mens-jackets
[Attach photo]
```

### Workflow 2: Google Drive → Products

**Use Case:** Drop images in Google Drive folder → Auto-import with pre-filled details

**Setup with Zapier:**
1. Trigger: New file in Google Drive folder
2. Get: Image URL
3. AI: Generate description (ChatGPT)
4. Action: Create product via API

### Workflow 3: Supplier Website → Products

**Use Case:** Paste supplier product URL → Auto-extract details

I've created a scraper script (see `scripts/product-scraper.js`)

---

## 📋 Available Categories

Before importing, make sure you use the correct category slugs:

- `mens-tops` - Men's Tops
- `mens-bottoms` - Men's Bottoms  
- `mens-jackets` - Men's Jackets
- `womens-tops` - Women's Tops
- `womens-bottoms` - Women's Bottoms
- `womens-dresses` - Women's Dresses
- `accessories` - Accessories

---

## 🔧 API Integration (For Developers)

### Bulk Import Endpoint

```bash
POST /api/admin/bulk-products
Content-Type: application/json
Cookie: [admin session cookie]

[
  {
    "name": "Product Name",
    "description": "Product description",
    "brand": "FOLSY",
    "categorySlug": "mens-tops",
    "price": 15000,
    "variants": [...]
  }
]
```

**Response:**
```json
{
  "message": "Processed 10 products",
  "created": 9,
  "failed": 1,
  "results": {
    "success": ["Product 1", "Product 2"],
    "errors": [
      {
        "product": "Product 3",
        "error": "Category not found"
      }
    ]
  }
}
```

### Single Product via API

```bash
POST /api/admin/bulk-products
Content-Type: application/json

[{ ...single product... }]
```

---

## 💡 Tips & Best Practices

### 1. **Image Optimization**
- Use WebP format (smaller file size)
- Resize to max 1200px width before uploading
- Use TinyPNG.com to compress

### 2. **SKU Naming Convention**
Format: `{COLOR}-{SIZE}-{PRODUCT_CODE}`
Example: `BLK-M-TS001` = Black, Medium, T-Shirt 001

### 3. **Pricing**
- Prices are in kobo (₦1 = 100 kobo)
- ₦150 = 15000
- ₦1,500 = 150000

### 4. **Stock Management**
- Set initial stock generously
- System tracks automatically as orders come
- Low stock alerts show on admin dashboard

### 5. **Product Descriptions**
Use this template:
```
[Opening line about product]

Features:
• Feature 1
• Feature 2
• Feature 3

Material: [fabric details]
Fit: [fit type]
Care: [washing instructions]
```

---

## 🔄 Automation Tools I've Created

### 1. Bulk Import Web Interface
**Location:** `/admin/bulk-import`
**Use:** Import multiple products from JSON

### 2. Bulk Import API
**Endpoint:** `/api/admin/bulk-products`
**Use:** Programmatic product creation

### 3. Example Scripts (see `/scripts` folder)
- `image-uploader.js` - Auto-upload images
- `product-scraper.js` - Extract from supplier sites
- `csv-to-json.js` - Convert CSV to FOLSY format
- `spreadsheet-import.js` - Direct from Google Sheets

---

## 🆘 Troubleshooting

### "Category not found"
- Check the category slug matches exactly
- Use lowercase with hyphens
- List of valid categories above

### "Product already exists"
- Product name must be unique
- System auto-generates slug from name
- Rename or delete existing product first

### "Missing required fields"
- Must have: name, price, categorySlug
- Must have at least 1 variant
- Each variant needs: sku, size, color, colorHex, stock

### "Invalid JSON format"
- Validate JSON: https://jsonlint.com/
- Check for missing commas, brackets
- Remove trailing commas

---

## 🎯 Next Steps

1. **Try Bulk Import:** Create 5-10 test products
2. **Set Up Images:** Choose Cloudinary or ImgBB
3. **Create Template:** Save your JSON template for future use
4. **Automate:** Set up WhatsApp or Google Drive workflow

**Need help?** The bulk import page has built-in examples and validation!

---

## 📞 Support

For questions about automation:
- Check `/admin/bulk-import` for live examples
- API errors show detailed messages
- Test with 1-2 products first before bulk importing

**Happy Automating! 🚀**
