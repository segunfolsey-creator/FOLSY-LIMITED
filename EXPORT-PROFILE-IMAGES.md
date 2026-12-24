# 📸 Export Social Media Profile Images

Your FOLSY icon (`/public/folsy-icon.svg`) needs to be exported as PNG for social media platforms.

## 🎯 Required Sizes

### Profile Picture (All Platforms)
Export `folsy-icon.svg` as PNG at **1024 × 1024 px**

## 🛠️ How to Export

### Method 1: Using Canva (Easiest)
1. Go to https://canva.com
2. Create custom size: 1024 × 1024 px
3. Upload `/public/folsy-icon.svg`
4. Resize to fit
5. Download as PNG (transparent background)

### Method 2: Using Figma (Free)
1. Go to https://figma.com
2. Create new file
3. Import `folsy-icon.svg`
4. Frame size: 1024 × 1024
5. Export as PNG 2x or 3x

### Method 3: Online Converter
1. Go to https://cloudconvert.com/svg-to-png
2. Upload `/public/folsy-icon.svg`
3. Set width: 1024, height: 1024
4. Convert and download

### Method 4: Using Inkscape (Advanced)
```bash
# Install Inkscape
# Then run:
inkscape folsy-icon.svg --export-type=png --export-width=1024 --export-height=1024 -o folsy-profile.png
```

## 📋 Files to Create

After exporting, save these files:

```
folsy-profile-1024.png     → All social media profile pictures
folsy-cover-facebook.png   → 820 × 312 px (Facebook cover)
folsy-cover-twitter.png    → 1500 × 500 px (Twitter header)
folsy-cover-youtube.png    → 2560 × 1440 px (YouTube banner)
```

## ✅ Quick Checklist

- [ ] Export icon as PNG 1024×1024
- [ ] Save as `folsy-profile-1024.png`
- [ ] Test on white and dark backgrounds
- [ ] Ensure gold accent (#F5A623) is visible
- [ ] Check transparency around edges
- [ ] Keep original SVG as backup

## 🎨 For Cover Photos

Create cover photos in Canva using:
- **Logo:** Use full FOLSY logo
- **Products:** Add 3-4 product images
- **Colors:** Navy (#0D1B2A), Gold (#F5A623), White
- **Text:** "Shop the Latest Trends" or similar

---

**Tip:** Keep the PNG files under 1MB for faster social media uploads!
