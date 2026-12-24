# 🎨 FOLSY Logo Assets

Your professional FOLSY brand logo has been created with 3 variations for different use cases.

## 📁 Logo Files Created

### 1. **Full Logo (Dark on Light)**
- **File:** `/public/folsy-logo.svg`
- **Size:** 520 × 140 px
- **Colors:** Dark Navy (#0D1B2A) + Gold (#F5A623)
- **Use for:** 
  - Website headers (light backgrounds)
  - Email signatures
  - Documents and presentations
  - Marketing materials (light backgrounds)

### 2. **Full Logo (White on Dark)**
- **File:** `/public/folsy-logo-white.svg`
- **Size:** 520 × 140 px
- **Colors:** White (#FFFFFF) + Gold (#F5A623)
- **Use for:**
  - Dark mode website headers
  - Night-themed pages
  - Dark backgrounds
  - Footer sections

### 3. **Icon Only**
- **File:** `/public/folsy-icon.svg`
- **Size:** 120 × 140 px
- **Colors:** Dark Navy (#0D1B2A) + Gold (#F5A623)
- **Use for:**
  - Favicon (browser tab icon)
  - App icons
  - Social media profile pictures
  - Small spaces where text won't fit
  - Loading spinners

## 🌐 View Your Logos

**Open in browser:**
```
http://localhost:3005/logo-preview.html
```

This preview page shows all your logo variations with:
- ✅ Light and dark backgrounds
- ✅ Usage guidelines
- ✅ Brand colors
- ✅ Do's and Don'ts
- ✅ File information

## 🎯 Logo Features

### The Stylized Ribbon 'F'
- Unique artistic representation of 'F'
- Flowing ribbon design suggests fashion and elegance
- **Gold accent** (#F5A623) adds luxury and warmth
- **Navy base** (#0D1B2A) provides sophistication

### Typography
- **Font:** Inter, Montserrat, Helvetica Neue
- **Weight:** 800 (Extra Bold)
- **Letter spacing:** 4px for bold presence
- **Tagline:** "FASHION & LIFESTYLE" in lighter weight

## 🚀 Using in Your Website

### In HTML
```html
<!-- Header (Light Background) -->
<img src="/folsy-logo.svg" alt="FOLSY - Fashion & Lifestyle" width="260" height="70">

<!-- Header (Dark Background) -->
<img src="/folsy-logo-white.svg" alt="FOLSY - Fashion & Lifestyle" width="260" height="70">

<!-- Favicon -->
<link rel="icon" href="/folsy-icon.svg" type="image/svg+xml">
```

### In React/Next.js
```jsx
import Image from 'next/image';

// Light background
<Image src="/folsy-logo.svg" alt="FOLSY" width={260} height={70} />

// Dark background
<Image src="/folsy-logo-white.svg" alt="FOLSY" width={260} height={70} />
```

### In CSS
```css
.logo {
  background-image: url('/folsy-logo.svg');
  background-size: contain;
  background-repeat: no-repeat;
  width: 260px;
  height: 70px;
}
```

## 🎨 Brand Colors

| Color Name | Hex Code | Usage |
|------------|----------|-------|
| **Night** | `#0D1B2A` | Primary text, logo, backgrounds |
| **Gold** | `#F5A623` | Accent, buttons, highlights |
| **White** | `#FFFFFF` | Light backgrounds, dark mode text |

## ✅ Logo Usage Guidelines

### DO:
- ✅ Use the full logo on light backgrounds
- ✅ Use the white version on dark backgrounds
- ✅ Maintain clear space around the logo (minimum 20px)
- ✅ Keep the gold accent visible
- ✅ Scale proportionally - never stretch

### DON'T:
- ❌ Don't change the colors
- ❌ Don't rotate or skew the logo
- ❌ Don't add effects (shadows, gradients, outlines)
- ❌ Don't place on busy backgrounds
- ❌ Don't modify the ribbon 'F' icon shape
- ❌ Don't use low-quality raster versions when SVG is available

## 📏 Minimum Sizes

- **Full Logo:** Minimum width 180px (web), 1 inch (print)
- **Icon Only:** Minimum size 32px × 32px

## 🌍 Social Media Sizes

For social media profile pictures, use `folsy-icon.svg`:
- **Facebook:** 180 × 180px
- **Instagram:** 320 × 320px
- **Twitter/X:** 400 × 400px
- **LinkedIn:** 300 × 300px

Export the icon SVG at these sizes for optimal display.

## 🖨️ Print Usage

SVG format is resolution-independent and perfect for print! 

**For professional printing:**
1. Open SVG in Adobe Illustrator or Inkscape
2. Export as high-resolution PDF or EPS
3. Use CMYK color mode:
   - Navy: C=100, M=85, Y=50, K=60
   - Gold: C=0, M=35, Y=90, K=0

## 📦 Vercel Deployment

When deploying to Vercel, your logos will be automatically available at:
- `https://yourdomain.com/folsy-logo.svg`
- `https://yourdomain.com/folsy-logo-white.svg`
- `https://yourdomain.com/folsy-icon.svg`

All files in the `/public` folder are served at the root level.

## 🔄 Updates

If you need logo variations or adjustments:
1. Edit the SVG files directly
2. SVG format is text-based and easy to modify
3. Test in `/logo-preview.html` before deploying

---

**Created:** December 22, 2026  
**Version:** 1.0  
**Status:** ✅ Production Ready

Your FOLSY brand identity is now complete and ready for Vercel deployment! 🎉
