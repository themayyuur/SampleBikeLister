# EliteMotors Supabase Setup Instructions

## 1. Create a Supabase Project

1. Go to [https://supabase.com](https://supabase.com)
2. Click "Start your project" and sign up/login
3. Click "New Project"
4. Fill in:
   - **Name**: EliteMotors (or your preferred name)
   - **Database Password**: Choose a strong password (save this!)
   - **Region**: Select closest to your users (e.g., US East)
5. Click "Create new project" and wait for setup (~2 minutes)

## 2. Get Your API Credentials

1. In your project dashboard, go to **Settings** → **API**
2. Copy these values:
   - **Project URL** (e.g., `https://xxxxx.supabase.co`)
   - **anon public** key (safe for browser use)

3. Update `/public/js/supabase-config.js`:
```javascript
const SUPABASE_URL = 'https://your-project-id.supabase.co';
const SUPABASE_ANON_KEY = 'your-anon-key-here';
```

## 3. Create Database Tables

Go to **SQL Editor** in your Supabase dashboard and run this SQL:

```sql
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Bikes table
CREATE TABLE bikes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    price NUMERIC NOT NULL,
    model_year INTEGER NOT NULL,
    description TEXT NOT NULL,
    long_description TEXT,
    engine_cc INTEGER,
    bhp INTEGER,
    miles_run INTEGER,
    number_of_owners INTEGER,
    insurance_validity DATE,
    is_published BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Bike images table
CREATE TABLE bike_images (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    bike_id UUID REFERENCES bikes(id) ON DELETE CASCADE,
    image_url TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Testimonials table
CREATE TABLE testimonials (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    customer_name TEXT NOT NULL,
    review TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Contact messages table
CREATE TABLE contact_messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    message TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_bikes_published ON bikes(is_published);
CREATE INDEX idx_bikes_created ON bikes(created_at DESC);
CREATE INDEX idx_bike_images_bike ON bike_images(bike_id);
```

## 4. Set Up Row Level Security (RLS)

Run this SQL to enable RLS policies:

```sql
-- Enable RLS on all tables
ALTER TABLE bikes ENABLE ROW LEVEL SECURITY;
ALTER TABLE bike_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_messages ENABLE ROW LEVEL SECURITY;

-- PUBLIC READ policies (for published content)
CREATE POLICY "Public can view published bikes" ON bikes
    FOR SELECT USING (is_published = true);

CREATE POLICY "Public can view bike images" ON bike_images
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM bikes WHERE bikes.id = bike_images.bike_id AND bikes.is_published = true
        )
    );

CREATE POLICY "Public can view testimonials" ON testimonials
    FOR SELECT USING (true);

-- PUBLIC WRITE policy (for contact form)
CREATE POLICY "Public can submit contact messages" ON contact_messages
    FOR INSERT WITH CHECK (true);

-- ADMIN policies (authenticated users)
CREATE POLICY "Admins can do everything on bikes" ON bikes
    FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Admins can do everything on bike_images" ON bike_images
    FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Admins can do everything on testimonials" ON testimonials
    FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Admins can read contact messages" ON contact_messages
    FOR SELECT USING (auth.role() = 'authenticated');
```

## 5. Create Storage Bucket

1. Go to **Storage** in your Supabase dashboard
2. Click "New bucket"
3. Name: `bike-images`
4. Check "Public bucket" (for public image access)
5. Click "Create bucket"

Then run this SQL for storage policies:

```sql
-- Storage policies
CREATE POLICY "Public can view bike images" ON storage.objects
    FOR SELECT USING (bucket_id = 'bike-images');

CREATE POLICY "Admins can upload bike images" ON storage.objects
    FOR INSERT WITH CHECK (bucket_id = 'bike-images' AND auth.role() = 'authenticated');

CREATE POLICY "Admins can delete bike images" ON storage.objects
    FOR DELETE USING (bucket_id = 'bike-images' AND auth.role() = 'authenticated');
```

## 6. Create Admin User

1. Go to **Authentication** → **Users**
2. Click "Add user" → "Create new user"
3. Enter:
   - Email: `admin@elitemotors.com` (or your email)
   - Password: Choose a strong password
4. Click "Create user"

**Note**: This user can now log in to the admin panel at `/admin/`

## 7. Add Sample Data (Optional)

```sql
-- Sample bikes
INSERT INTO bikes (title, price, model_year, description, long_description, engine_cc, bhp, miles_run, number_of_owners, is_published)
VALUES 
    ('Ducati Panigale V4', 28500, 2023, 'Pristine condition, low miles. The ultimate Italian sportbike.', '<p>The Ducati Panigale V4 represents the pinnacle of Italian motorcycle engineering.</p>', 1103, 214, 3200, 1, true),
    ('BMW S1000RR', 22900, 2022, 'German precision engineering. Track-ready performance.', '<p>The BMW S1000RR has been the benchmark for superbike performance.</p>', 999, 205, 5400, 2, true),
    ('Kawasaki Ninja H2', 31500, 2023, 'Supercharged beast. Unmatched acceleration.', '<p>The Kawasaki Ninja H2 is unlike any other production motorcycle.</p>', 998, 228, 2100, 1, true);

-- Sample testimonials
INSERT INTO testimonials (customer_name, review)
VALUES 
    ('James Mitchell', 'EliteMotors made my dream of owning a Ducati come true. Professional service from start to finish.'),
    ('Sarah Chen', 'The attention to detail and transparency throughout the buying process was exceptional.'),
    ('Michael Torres', 'Third bike I''ve purchased from EliteMotors. They never disappoint. True professionals.');
```

## 8. Deployment Options

### Option A: Vercel (Recommended)
1. Push your code to GitHub
2. Import to Vercel
3. Add environment variables if needed
4. Deploy!

### Option B: Netlify
1. Build command: None (static files)
2. Publish directory: `public`
3. Deploy

### Option C: Traditional Hosting
1. Upload contents of `/public` folder to your web server
2. Ensure proper MIME types for `.html`, `.css`, `.js` files

## Troubleshooting

### "Supabase not configured" error
- Make sure you've updated `supabase-config.js` with your actual credentials

### Can't log in to admin
- Verify the user was created in Supabase Auth
- Check browser console for error messages
- Ensure RLS policies are set up correctly

### Images not uploading
- Verify the `bike-images` bucket exists
- Check storage policies are applied
- Ensure you're logged in as admin

### Data not showing
- Check RLS policies allow SELECT for the correct conditions
- Verify `is_published = true` for public bikes
- Check browser console for API errors
