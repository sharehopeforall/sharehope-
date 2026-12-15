-- Content images should come only from an explicit upload in the CMS.
-- Remove legacy stock-photo URLs that were seeded as visual fallbacks.
UPDATE programs
SET image_url = NULL,
    updated_at = NOW()
WHERE image_url LIKE 'https://images.unsplash.com/%';

UPDATE events
SET image_url = NULL,
    updated_at = NOW()
WHERE image_url LIKE 'https://images.unsplash.com/%';

UPDATE blog_posts
SET cover_image_url = NULL,
    updated_at = NOW()
WHERE cover_image_url LIKE 'https://images.unsplash.com/%';
