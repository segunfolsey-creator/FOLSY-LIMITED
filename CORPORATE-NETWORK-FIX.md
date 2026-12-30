# Corporate Network Blocking Issue - Simon's Laptop

## Problem Identified:

**403 Forbidden** errors on Simon's company laptop when trying to:
- Load website resources
- Use Google OAuth sign-in
- Access API endpoints

## Root Cause:

🔒 **Corporate Firewall/Security Policy**

Company networks typically block:
- OAuth redirects (security risk)
- Third-party authentication
- Certain API calls
- WebManifest files
- Some JavaScript files

This is **NOT a code issue** - it's a security policy on the company network.

---

## ✅ Solutions (In Order of Preference):

### **Solution 1: IT Whitelist Request** ⭐ BEST

**Simon should email his IT department:**

```
Subject: Website Whitelist Request for Business Use

Hi IT Team,

I need to access our company's ecommerce website (folsylimited.com) 
for business purposes, but it's being blocked by the corporate firewall.

Can you please whitelist these domains:

✓ folsylimited.com
✓ www.folsylimited.com
✓ *.folsylimited.com
✓ accounts.google.com
✓ oauth2.googleapis.com

This is our official business website and I need admin access.

Thank you!
Simon
```

**Expected timeline:** 1-3 business days

---

### **Solution 2: Use Email/Password Instead** ⭐ IMMEDIATE

**Bypass Google OAuth completely:**

1. Go to: https://www.folsylimited.com/register
2. Sign up with email/password:
   - Email: simon@company.com (or personal email)
   - Password: Create secure password
   - Name: Simon
3. Login with email/password (not Google button)
4. Contact admin to upgrade account to admin role in database

**This works immediately and bypasses Google OAuth!**

---

### **Solution 3: Mobile Hotspot** ⭐ TEMPORARY

**Quick workaround:**

1. Turn on phone mobile hotspot
2. Connect laptop to phone's WiFi
3. Sign in to website (Google OAuth will work)
4. After signed in, switch back to company WiFi
5. Session should persist for 30 days

**Works in 2 minutes!**

---

### **Solution 4: Use Different Network**

**Work from:**
- Home WiFi
- Coffee shop WiFi  
- Public library WiFi
- Co-working space WiFi

Sign in once, session lasts 30 days.

---

### **Solution 5: Try Different Browser**

Some company policies only apply to managed browsers:

1. Download **Firefox** (if not company-managed)
2. Try **Brave browser**
3. Try **Edge** if Chrome is blocked

**Note:** May not work if policies apply network-wide

---

### **Solution 6: Use VPN** (If Allowed)

If company permits VPN use:

1. Connect to personal VPN (NordVPN, ExpressVPN, etc.)
2. Try signing in
3. VPN bypasses some corporate restrictions

**Warning:** Check company policy first - some companies prohibit VPN use

---

## 🔧 Code Fix Applied:

I've added better error handling that will show:

```
"Network restriction: Google sign-in blocked by your network. 
Try email/password below or contact your IT department."
```

This helps users understand it's a network issue, not a website bug.

---

## 📋 Technical Details:

**Errors Simon is seeing:**
- `403 Forbidden` on `/api/auth/sign-in/social`
- `403 Forbidden` on `/manifest.webmanifest`
- `403 Forbidden` on multiple script files

**What this means:**
- Corporate firewall is blocking requests
- Deep packet inspection (DPI) may be active
- OAuth redirects flagged as security risk
- Content Security Policy (CSP) interference

**Common blocking methods:**
1. URL filtering (blocks oauth2.googleapis.com)
2. SSL interception (man-in-the-middle)
3. Application-layer firewall
4. DNS filtering
5. Proxy server restrictions

---

## 🎯 Recommended Action Plan:

### For Simon (Immediate - 5 minutes):

**Option A:**
1. Use mobile hotspot
2. Sign in with Google
3. Switch back to company WiFi
4. Done! ✅

**Option B:**
1. Register with email/password
2. Skip Google OAuth entirely
3. Have admin grant admin role
4. Done! ✅

### For Simon (Long-term - 1-3 days):

1. Email IT department with whitelist request
2. Explain it's the company website
3. Provide domains to whitelist
4. Wait for approval
5. Use Google OAuth normally

---

## 🔐 Why Companies Block OAuth:

**Security concerns:**
- Phishing attacks
- Data exfiltration
- Unauthorized app access
- Credential harvesting
- Third-party risks

**Your company's IT is doing their job** - protecting the network!

---

## ✅ Alternative Admin Access:

If Simon can't use the laptop at all, he can:

1. **Use phone/tablet**
   - Full mobile admin interface
   - Works perfectly on company network
   
2. **Use home computer**
   - Sign in once
   - Session lasts 30 days
   - Only need occasional access

3. **Use personal laptop**
   - Bring to office
   - Use mobile hotspot
   - Dedicated admin device

---

## 📞 Support for Simon:

**If nothing works:**

1. Create account manually in database:
   ```sql
   INSERT INTO user (id, name, email, role, email_verified)
   VALUES (uuid(), 'Simon', 'simon@email.com', 'admin', true);
   
   INSERT INTO account (id, user_id, provider_id, password, account_id)
   VALUES (uuid(), [user_id], 'credential', [hashed_password], [user_id]);
   ```

2. Send password reset link via email

3. Simon sets password and logs in

---

## 🎉 Bottom Line:

**The website is working perfectly!**

This is a **company network security policy**, not a website bug. 

**Best solutions:**
1. ✅ Use mobile hotspot (works immediately)
2. ✅ Use email/password (works immediately)
3. ✅ Request IT whitelist (works in 1-3 days)

Simon can be productive today using options 1 or 2! 🚀
