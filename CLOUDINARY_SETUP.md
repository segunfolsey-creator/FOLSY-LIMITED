# ☁️ Cloudinary Setup Guide for FOLSY

## Why Cloudinary?

- ✅ **Free tier:** 25 GB storage, 25 GB bandwidth/month
- ✅ **Automatic optimization:** Compress images without quality loss
- ✅ **Auto-resize:** Generate thumbnails on-the-fly
- ✅ **Fast CDN:** Images load super fast worldwide
- ✅ **Easy upload:** Drag & drop or API
- ✅ **Transform images:** Crop, resize, filters, watermarks

**Perfect for e-commerce product images!**

---

## Step 1: Sign Up (5 minutes)

1. Go to: https://cloudinary.com/users/register_free

2. Fill in details:
   - **Email:** segunfolsey@gmail.com (or any email)
   - **Cloud name:** Choose a name (e.g., "folsy" or "folsy-store")
   - **Password:** Create strong password

3. Click **"Create Account"**

4. ✅ You're in! Free forever (no credit card needed)

---

## Step 2: Get Your Credentials (2 minutes)

1. After signup, you'll see the **Dashboard**

2. Look for the **"Product Environment Credentials"** section at the top

3. Copy these 3 values:
   ```
   Cloud Name: your-cloud-name
   API Key: 123456789012345
   API Secret: abcdefghijklmnopqrstuvwxyz123
   ```

4. Keep them safe - we'll add them to FOLSY next!

---

## Step 3: Add to FOLSY (1 minute)

1. Open `.env.local` file in your FOLSY project

2. Find this section:
   ```env
   # Product images (Cloudinary)
   CLOUDINARY_CLOUD_NAME=
   CLOUDINARY_API_KEY=
   CLOUDINARY_API_SECRET=
   ```

3. Paste your credentials:
   ```env
   # Product images (Cloudinary)
   CLOUDINARY_CLOUD_NAME=folsy-store
   CLOUDINARY_API_KEY=123456789012345
   CLOUDINARY_API_SECRET=abcdefghijklmnopqrstuvwxyz123
   ```

4. Save the file

5. Restart dev server:
   ```bash
   # Stop current server (Ctrl+C)
   npm run dev
   ```

---

## Step 4: Test Upload (1 minute)

1. Go to: http://localhost:3005/admin/products/new

2. In the **"Images"** section, you should now see an **"Upload"** button

3. Click **"Upload"** and select a product image

4. ✅ Image uploads to Cloudinary and URL appears automatically!

---

## 🎨 How It Works

### For Simon:

#### Option 1: Upload via Admin (Easiest)
1. Go to add/edit product page
2. Click "Upload" in images section
3. Select image from computer
4. ✅ Image uploaded + URL added automatically

#### Option 2: Bulk Upload
1. Go to Cloudinary dashboard
2. Click "Media Library"
3. Drag & drop multiple images
4. Copy URLs
5. Use in bulk import JSON

#### Option 3: Direct URL
If image is already online somewhere:
1. Just paste the URL
2. No upload needed
3. Works instantly

---

## 📊 Cloudinary Dashboard Features

### Media Library
- View all uploaded images
- Organize in folders
- Search by tags
- Bulk operations
- Download originals

### Transformations
Cloudinary can transform images on-the-fly:

```
Original: https://res.cloudinary.com/folsy/image/upload/v1234/product.jpg

Thumbnail: https://res.cloudinary.com/folsy/image/upload/w_200,h_200,c_fill/v1234/product.jpg

Compressed: https://res.cloudinary.com/folsy/image/upload/q_auto,f_auto/v1234/product.jpg
```

**FOLSY does this automatically!**

### Usage Stats
See how much storage/bandwidth you're using:
- Dashboard → Account → Usage

---

## 🚀 Advanced Features (Optional)

### Auto-Optimization
Every image uploaded via FOLSY is automatically:
- Compressed (smaller file size)
- Converted to WebP (modern format)
- Resized for web (not huge raw photos)
- Cached on CDN (super fast loading)

**All automatic - no work needed!**

### Transformations
Need different sizes? Just change URL:

```javascript
// Original
https://res.cloudinary.com/folsy/image/upload/v1234/shirt.jpg

// Thumbnail (200x200)
https://res.cloudinary.com/folsy/image/upload/w_200,h_200,c_fill/v1234/shirt.jpg

// Large (800x800)
https://res.cloudinary.com/folsy/image/upload/w_800,h_800,c_fit/v1234/shirt.jpg

// Compressed
https://res.cloudinary.com/folsy/image/upload/q_auto,f_auto/v1234/shirt.jpg
```

### Folders
Organize images by category:
```
/mens-tops/
/womens-dresses/
/accessories/
```

Upload to folder: Set `folder` option in FOLSY code

### Backup
Cloudinary keeps:
- Original uploads forever
- Backup versions
- Edit history

**Your images are safe!**

---

## 💰 Free Tier Limits

### What's Included (Free Forever):
- ✅ **25 GB storage** (~25,000 product images)
- ✅ **25 GB bandwidth/month** (~250,000 views/month)
- ✅ **25 credits/month** (transformations)
- ✅ **Unlimited uploads**
- ✅ **CDN delivery**
- ✅ **Image optimization**

### For Reference:
- 1 product photo = ~1 MB
- 25 GB = 25,000 photos
- 1,000 products × 4 photos each = 4,000 photos = 4 GB

**Free tier handles thousands of products easily!**

### If You Need More:
- **Plus Plan:** $89/month
  - 100 GB storage
  - 100 GB bandwidth
  - More transformations

**But free tier is plenty for starting!**

---

## 🔧 Troubleshooting

### "Upload button not showing"
**Cause:** Credentials not configured
**Fix:** 
1. Check `.env.local` has all 3 credentials
2. Restart dev server
3. Hard refresh browser (Ctrl+Shift+R)

### "Upload failed"
**Cause:** Invalid credentials
**Fix:**
1. Double-check credentials in Cloudinary dashboard
2. Copy exactly (no extra spaces)
3. Restart server

### "Image not displaying"
**Cause:** URL might be wrong
**Fix:**
1. Check URL starts with `https://res.cloudinary.com/`
2. Try opening URL in new browser tab
3. If 404, re-upload image

### "Quota exceeded"
**Cause:** Used all 25 GB bandwidth for the month
**Fix:**
1. Wait for next month (resets)
2. Optimize images more (smaller files)
3. Consider paid plan if needed

---

## 📱 Mobile Upload

### From Phone:
1. Open admin on phone browser
2. Click "Upload"
3. Choose "Take Photo" or "Choose from Gallery"
4. ✅ Uploads directly to Cloudinary!

**Perfect for adding products on-the-go!**

---

## 🎯 Best Practices

### Image Guidelines:
1. **Format:** JPG for photos, PNG for graphics
2. **Size:** Max 2MB per image (Cloudinary compresses anyway)
3. **Dimensions:** At least 800×800px for products
4. **Background:** White or transparent works best
5. **Naming:** Descriptive names (blue-shirt-front.jpg)

### Organization:
1. Use folders for categories
2. Tag images (color, season, style)
3. Keep originals backed up locally too
4. Delete unused images to save storage

### Performance:
1. Let Cloudinary optimize (it's automatic)
2. Use WebP format (automatic)
3. Enable lazy loading (FOLSY does this)
4. Compress before uploading if images are huge

---

## 🔐 Security

### API Credentials:
- ✅ Never commit `.env.local` to git
- ✅ Use different credentials for production
- ✅ Regenerate if exposed
- ✅ Store securely

### Upload Restrictions:
Cloudinary automatically:
- ✅ Validates file types
- ✅ Limits file sizes
- ✅ Scans for malware
- ✅ Prevents hotlinking

**Your images are secure!**

---

## 📊 Usage Monitoring

### Check Usage:
1. Go to Cloudinary Dashboard
2. Click "Usage" in left menu
3. See storage, bandwidth, transformations used

### Set Alerts:
1. Go to Settings
2. Set usage threshold (e.g., 80%)
3. Get email when approaching limit

---

## 🎁 Bonus Features

### Auto-Generate Thumbnails
FOLSY automatically creates:
- Product grid thumbnails
- Detail page images
- Cart preview images

**All optimized from one upload!**

### Image Analytics
See which products get viewed most:
- Dashboard → Analytics
- Track image views
- Optimize popular products

### Automatic Backup
Every upload is backed up:
- Original kept forever
- Version history
- Restore anytime

---

## 🚀 Integration Status

### ✅ Ready in FOLSY:
- Upload widget on admin product pages
- Automatic optimization
- CDN delivery
- Thumbnail generation
- Bulk import support

### ⏳ Coming Soon (if needed):
- Direct upload from bulk import page
- Folder organization UI
- Image editor integration
- Advanced transformations UI

---

## 📞 Support

### Cloudinary Help:
- **Documentation:** https://cloudinary.com/documentation
- **Support:** https://support.cloudinary.com
- **Community:** https://community.cloudinary.com

### FOLSY Integration:
- Check this guide
- Test with one image first
- Contact if upload button missing

---

## ✅ Quick Checklist

Before using Cloudinary:
- [ ] Signed up for free account
- [ ] Got cloud name, API key, API secret
- [ ] Added to `.env.local`
- [ ] Restarted dev server
- [ ] Tested upload on product page
- [ ] Uploaded test image successfully
- [ ] Image displays on frontend

---

## 🎉 You're All Set!

Simon can now:
- ✅ Upload images easily
- ✅ Automatic optimization
- ✅ Fast CDN delivery
- ✅ 25,000+ products supported (free)
- ✅ Works on phone
- ✅ Professional image hosting

**No more manual image management!** 🚀

---

## Next Steps

1. **Sign up:** https://cloudinary.com/users/register_free
2. **Get credentials:** Copy from dashboard
3. **Add to `.env.local`:** Paste the 3 values
4. **Restart server:** `npm run dev`
5. **Test upload:** Try adding product image
6. ✅ **Done!**

**Takes 10 minutes total!**
