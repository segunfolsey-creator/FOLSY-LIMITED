# ☁️ Cloudinary Quick Start - 10 Minutes Setup

## Good News! ✅

Cloudinary is **already integrated** into FOLSY! You just need to add your credentials and it works immediately.

---

## Step 1: Sign Up (5 minutes)

1. **Go to:** https://cloudinary.com/users/register_free

2. **Fill in:**
   - Email: segunfolsey@gmail.com
   - Choose a Cloud Name: `folsy` or `folsy-store` (remember this!)
   - Create password

3. **Click:** "Create Account"

4. ✅ Free forever - no credit card needed!

---

## Step 2: Get Credentials (2 minutes)

After signup, you'll see your dashboard with **"Product Environment Credentials"** at the top.

**Copy these 3 values:**
```
Cloud Name: ____________
API Key: ____________
API Secret: ____________
```

---

## Step 3: Add to FOLSY (2 minutes)

1. **Open:** `FOLSEY LIMITED/.env.local`

2. **Find this section** (around line 60):
```env
# Product images (Cloudinary)
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

3. **Paste your values:**
```env
# Product images (Cloudinary)
CLOUDINARY_CLOUD_NAME=folsy-store
CLOUDINARY_API_KEY=123456789012345
CLOUDINARY_API_SECRET=abcdefghijklmnopqrstuvwxyz123
```

4. **Save the file**

---

## Step 4: Restart Server (1 minute)

```bash
# In terminal, stop server (Ctrl+C)
# Then restart:
npm run dev
```

---

## Step 5: Test Upload! ✅

1. **Go to:** http://localhost:3005/admin/products/new

2. **Scroll to:** "Images" section

3. **You'll now see:** 
   - Input for pasting URL (still works)
   - **Upload button** (NEW!)

4. **Click:** "Upload" button

5. **Select:** A product image from your computer

6. **Watch:** 
   - Image uploads to Cloudinary
   - URL appears automatically
   - Thumbnail shows up

7. ✅ **Done!** Image is on Cloudinary CDN and loads super fast!

---

## How Simon Uses It

### Method 1: Upload from Computer (Easiest!)
1. Add/Edit product
2. Click "Upload" in images section
3. Select image
4. ✅ Automatically uploaded + optimized

### Method 2: Paste URL (Still Works)
1. If image is already online
2. Paste URL in input field
3. Click "Add URL"
4. ✅ Works instantly

### Method 3: Bulk Upload
1. Go to Cloudinary dashboard
2. Media Library → Upload
3. Drag & drop 100 images
4. Copy URLs
5. Use in bulk import

---

## What You Get (Free Tier)

✅ **25 GB storage** = ~25,000 product images  
✅ **25 GB bandwidth/month** = ~250,000 views/month  
✅ **Automatic optimization** = Smaller, faster images  
✅ **CDN delivery** = Fast loading worldwide  
✅ **Unlimited uploads** = No upload limits  
✅ **Backup & versions** = Images safely stored  

**Perfect for 1,000+ products!**

---

## Troubleshooting

### "Upload button not showing"
1. Check `.env.local` has all 3 values
2. Restart server: Stop (Ctrl+C) → `npm run dev`
3. Hard refresh browser (Ctrl+Shift+R)

### "Upload failed"
1. Double-check credentials from Cloudinary dashboard
2. Make sure no extra spaces when copying
3. Restart server

### "Image not displaying"
1. URL should start with `https://res.cloudinary.com/`
2. Try opening URL in new tab to verify it works
3. If 404, re-upload the image

---

## Next Steps

1. ✅ Sign up: https://cloudinary.com/users/register_free
2. ✅ Copy 3 credentials from dashboard
3. ✅ Paste into `.env.local`
4. ✅ Restart server
5. ✅ Test upload on product page

**Total time: 10 minutes!**

---

## Need More Help?

📖 **Full guide:** See `CLOUDINARY_SETUP.md` for detailed info
🎯 **Quick test:** Try uploading one product image to verify
💡 **Pro tip:** Upload all images to Cloudinary first, then bulk import products

---

## ✨ What's Already Built

FOLSY already has:
- ✅ Upload widget integrated
- ✅ Automatic image optimization
- ✅ Thumbnail generation
- ✅ CDN delivery
- ✅ Secure upload signatures

**You just add credentials and it works!** 🚀
