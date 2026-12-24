# Delivery Tracking System Setup Guide

## Overview

FOLSY now includes a comprehensive delivery tracking system with:
- Real-time GPS location tracking
- Google Maps integration
- Courier assignment and management
- Customer tracking interface
- Admin dashboard for delivery management
- Location history tracking
- Estimated delivery times

---

## 🔑 Google Maps API Setup (Required)

### Step 1: Enable Google Maps APIs

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Select your project (same one used for OAuth)
3. Navigate to **APIs & Services** → **Library**
4. Enable the following APIs:
   - **Maps JavaScript API** (for displaying maps)
   - **Geocoding API** (for address to coordinates conversion)
   - **Places API** (for address autocomplete - optional)

### Step 2: Create API Key

1. Go to **APIs & Services** → **Credentials**
2. Click **Create Credentials** → **API Key**
3. Copy the API key
4. Click **Edit API key** (recommended restrictions):
   - **Application restrictions**: 
     - Add `HTTP referrers`
     - Add: `http://localhost:3005/*` (for development)
     - Add: `https://folsylimited.com/*` (for production)
   - **API restrictions**:
     - Select "Restrict key"
     - Choose: Maps JavaScript API, Geocoding API, Places API
5. Click **Save**

### Step 3: Add to Environment Variables

Add the API key to `.env.local`:

```env
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=YOUR_API_KEY_HERE
```

---

## 📦 Database Schema

The delivery tracking system uses 2 new tables:

### 1. `delivery_tracking`
Stores main delivery information:
- Tracking number (unique)
- Courier details (name, phone, vehicle)
- Current location (GPS coordinates + address)
- Pickup & dropoff locations
- Estimated & actual delivery times
- Status (pending, picked_up, in_transit, out_for_delivery, delivered, failed)

### 2. `delivery_location_history`
Stores location history for route tracking:
- Tracking ID reference
- Location snapshots (coordinates + address + timestamp)
- Automatically recorded when location updates

---

## 🎯 Features

### For Customers:

1. **Track Order Page** (`/track` or `/order/[number]/track`)
   - Live map showing courier location
   - Estimated arrival time
   - Delivery status updates
   - Route history
   - Courier contact information

2. **Order Status Updates**
   - Real-time notifications when status changes
   - Email notifications at each milestone
   - SMS notifications (optional, requires Twilio)

### For Admin:

1. **Delivery Management Dashboard** (`/admin/deliveries`)
   - List all deliveries
   - Filter by status
   - Assign couriers
   - Update locations manually
   - View delivery metrics

2. **Order Detail Enhancement** (`/admin/orders/[id]`)
   - Assign delivery tracking
   - Generate tracking number
   - Update courier information
   - Track delivery progress

3. **Courier Management**
   - Add/edit courier profiles
   - Assign deliveries
   - View courier performance
   - Contact couriers

### For Couriers (Future Enhancement):

1. **Mobile App Interface**
   - Accept/decline deliveries
   - Update location automatically (GPS)
   - Mark delivery as complete
   - Upload proof of delivery photos
   - Navigation to delivery address

---

## 🚀 Implementation Plan

### Phase 1: Admin Interface (Current)
✅ Database schema created
✅ Admin name updated to "Simon"
⬜ Create tracking number generator
⬜ Build admin delivery management page
⬜ Add courier assignment form
⬜ Create location update interface

### Phase 2: Customer Tracking Interface
⬜ Build public tracking page
⬜ Integrate Google Maps display
⬜ Show real-time courier location
⬜ Display delivery route
⬜ Add estimated arrival calculation

### Phase 3: Automation & Integration
⬜ Auto-generate tracking on order confirmation
⬜ Integrate with logistics API (optional)
⬜ SMS notifications (Twilio)
⬜ WhatsApp status updates
⬜ Email tracking link

### Phase 4: Courier Mobile App
⬜ React Native mobile app
⬜ GPS location auto-update
⬜ Push notifications
⬜ Proof of delivery capture
⬜ Route optimization

---

## 🔧 Configuration Options

### Tracking Number Format

Default: `TRK-YYYYMMDD-XXXX`
- `TRK` prefix for tracking
- Date stamp
- Random 4-digit number

Can be customized in code.

### Location Update Frequency

For automatic GPS tracking:
- **High frequency**: Every 30 seconds (mobile data intensive)
- **Medium frequency**: Every 2 minutes (balanced)
- **Low frequency**: Every 5 minutes (data saving)

For manual updates:
- Admin updates as needed
- Courier updates at key milestones

### Delivery Status Workflow

```
pending → picked_up → in_transit → out_for_delivery → delivered
                                  ↓
                              failed/returned
```

---

## 📊 Data Structure

### Location Object

```typescript
{
  latitude: number;      // e.g., 6.5244
  longitude: number;     // e.g., 3.3792
  address: string;       // Human-readable address
  timestamp: string;     // ISO 8601 format
}
```

### Delivery Tracking Record

```typescript
{
  id: string;
  orderId: string;
  trackingNumber: string;
  courierName?: string;
  courierPhone?: string;
  courierVehicle?: string;
  currentLocation?: DeliveryLocation;
  estimatedDeliveryTime?: Date;
  actualDeliveryTime?: Date;
  pickupLocation?: DeliveryLocation;
  dropoffLocation?: DeliveryLocation;
  status: 'pending' | 'picked_up' | 'in_transit' | 'out_for_delivery' | 'delivered' | 'failed';
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}
```

---

## 🌍 Logistics API Integration (Optional)

### Supported Services:

1. **Kwik Delivery** (Nigerian)
   - API for courier dispatch
   - Real-time tracking
   - Proof of delivery

2. **GIG Logistics** (Nigerian)
   - Nationwide coverage
   - API integration
   - Live tracking

3. **DHL Nigeria**
   - International shipping
   - Tracking API
   - Automated updates

4. **Fedex/UPS**
   - International orders
   - Full tracking integration

### Manual Tracking (Current)

For now, FOLSY uses manual tracking where:
- Admin assigns couriers
- Courier updates location via admin panel or mobile app
- Customers see updates in real-time

---

## 🔐 Security & Privacy

### Location Data:
- Only courier's current location is shared
- Historical route is aggregated (not real-time replay)
- Courier personal data is protected
- Customer address is masked (shows area, not exact location)

### Access Control:
- Customers can only track their own orders
- Access token required for guest orders
- Admin can track all deliveries
- Couriers can only see assigned deliveries

---

## 💰 Cost Considerations

### Google Maps API Pricing:

**Maps JavaScript API:**
- First 28,500 loads/month: FREE
- After: $7 per 1,000 loads
- Typical usage: 100-500 loads/day

**Geocoding API:**
- First 40,000 requests/month: FREE
- After: $5 per 1,000 requests
- Typical usage: 50-200 requests/day

**Estimated Monthly Cost:**
- Small business (<100 orders/day): **FREE**
- Medium business (100-500 orders/day): **$0-50/month**
- Large business (500+ orders/day): **$50-200/month**

### Optimization Tips:
- Cache geocoding results
- Use static maps for order history
- Implement map loading only when tracking is viewed
- Set usage quotas in Google Cloud Console

---

## 📱 Customer Experience Flow

### 1. Order Placed
```
Order confirmed → Tracking number generated
     ↓
Customer receives email: "Your order #12345 is confirmed"
     ↓
Email includes tracking link: folsylimited.com/track?number=TRK-20261222-1234
```

### 2. Order Shipped
```
Admin marks as "shipped" → Assigns courier
     ↓
System creates delivery tracking record
     ↓
Customer receives: "Your order is out for delivery!"
     ↓
Tracking page shows: Courier location + ETA
```

### 3. In Transit
```
Courier updates location (manual or automatic)
     ↓
Customer tracking page updates in real-time
     ↓
Map shows courier moving toward destination
     ↓
ETA recalculates based on distance
```

### 4. Delivered
```
Courier marks as "delivered"
     ↓
Customer receives confirmation
     ↓
Tracking page shows: "Delivered at 2:45 PM"
     ↓
Request for review/feedback
```

---

## 🎨 UI Components to Build

### Customer Tracking Page:
- [ ] Live Google Map with courier marker
- [ ] Delivery status timeline
- [ ] Courier information card
- [ ] ETA countdown
- [ ] Contact courier button
- [ ] Delivery route polyline
- [ ] Location history list

### Admin Delivery Management:
- [ ] Delivery list with filters
- [ ] Courier assignment form
- [ ] Location update form
- [ ] Tracking number generator
- [ ] Delivery metrics dashboard
- [ ] Courier performance stats

### Order Detail Enhancement:
- [ ] "Create Tracking" button
- [ ] Tracking status display
- [ ] Quick courier assignment
- [ ] Location update quick action

---

## 🚦 Next Steps

1. **Get Google Maps API Key** (5 minutes)
   - Follow Step 1-3 above
   - Add to `.env.local`

2. **Build Admin Interface** (2-3 hours)
   - Delivery management page
   - Courier assignment form
   - Location update interface

3. **Build Customer Tracking** (3-4 hours)
   - Public tracking page
   - Google Maps integration
   - Real-time updates

4. **Test & Deploy** (1 hour)
   - Test with sample data
   - Verify map display
   - Check mobile responsiveness

---

## 📞 Support

For questions about delivery tracking setup:
- Technical: Check FOLSY documentation
- Google Maps API: https://developers.google.com/maps
- Logistics Integration: Contact Nigerian courier services

---

**Ready to implement? Let's start with getting your Google Maps API key!**
