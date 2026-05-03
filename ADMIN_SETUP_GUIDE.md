# Admin Setup Guide - Smart83 Enhanced

## How Admin Login Works

Smart83 Enhanced uses **Manus OAuth** for authentication. The admin role is determined by:

1. **User registers/logs in via Manus OAuth**
2. **System checks user's role in database** (default: "user")
3. **If role = "admin", user gets admin privileges**

## How to Create an Admin User

### Option 1: Via Database (Recommended for First Admin)

```sql
-- Update an existing user to admin role
UPDATE users 
SET role = 'admin' 
WHERE email = 'your-email@example.com';
```

### Option 2: Via Management UI

1. Go to your Manus project Dashboard
2. Click on **Database** panel
3. Find the `users` table
4. Edit the user record and change `role` from "user" to "admin"
5. Save changes

### Option 3: Via SQL Script

```bash
# Connect to your database
mysql -h <host> -u <user> -p <database>

# Run the update
UPDATE users SET role = 'admin' WHERE email = 'your-email@example.com';
```

## Admin Features Available

Once you're an admin, you can:

### 1. Trigger Job Ingestion
```
POST /api/trpc/scraper.ingestJobs
```
Manually trigger job scraping from all sources (JSearch API + web scrapers)

### 2. Check Scraper Status
```
GET /api/trpc/scraper.getStatus
```
View status of last ingestion and any errors

### 3. Access Admin Dashboard (if implemented)
```
/admin or /dashboard
```
View analytics, user management, system health

## Step-by-Step: Set Up Your First Admin

### Step 1: Register on Smart83
1. Go to https://smart83enh-gfbtlvde.manus.space
2. Click "Login" 
3. Complete Manus OAuth login
4. You're now registered as a regular user

### Step 2: Promote to Admin
1. Go to Manus project Management UI
2. Click **Database** panel
3. Find `users` table
4. Search for your email
5. Click the record to edit
6. Change `role` from "user" to "admin"
7. Save

### Step 3: Verify Admin Access
1. Refresh the Smart83 website
2. You should now see admin features/menu
3. Try triggering job ingestion: `scraper.ingestJobs`

## Admin Endpoints

### Scraper Endpoints (Admin Only)

**Ingest Jobs**
```
POST /api/trpc/scraper.ingestJobs
Response: {
  success: true,
  jobsIngested: 150,
  sources: ["jsearch", "pnet", "careerjunction"],
  duration: "2m 30s"
}
```

**Get Scraper Status**
```
GET /api/trpc/scraper.getStatus
Response: {
  lastRun: "2026-05-03T06:00:00Z",
  jobsIngested: 150,
  errors: [],
  nextRun: "2026-05-03T12:00:00Z"
}
```

## Troubleshooting

### "Unauthorized: Admin access required"
- You're not an admin yet
- Check your role in the database (should be "admin")
- Refresh the page after updating role

### Job ingestion not working
- Check if JSEARCH_API_KEY is configured (optional, system falls back to web scrapers)
- Check scraper.getStatus for errors
- Verify database connectivity

### Can't find users table in Database panel
- Make sure you're in the correct database
- Try refreshing the page
- Check the database connection in Settings

## Admin Responsibilities

As an admin, you should:

1. **Monitor Job Ingestion** - Check that jobs are being ingested 4x daily
2. **Review Errors** - Check scraper status for any issues
3. **Manage Users** - Promote other admins if needed
4. **Monitor Performance** - Watch database size and query performance
5. **Update Configuration** - Adjust JSEARCH_API_KEY if needed

## Security Notes

- Admin role gives access to sensitive operations
- Only promote trusted users to admin
- Monitor admin activity for security
- Consider implementing audit logging for admin actions
- Change passwords regularly

## Next Steps

1. ✅ Register on Smart83 Enhanced
2. ✅ Promote yourself to admin via Database panel
3. ✅ Verify admin access works
4. ✅ Trigger first manual job ingestion
5. ✅ Monitor scheduled ingestions (4x daily)
6. ✅ Set up additional admins if needed
