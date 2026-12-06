UPDATE programs
SET translations = jsonb_set(
        jsonb_set(
            jsonb_set(
                jsonb_set(
                    translations,
                    '{en,description}',
                    '"We support maternal care, distribute nutritional support packages to families in need, and provide vital wellness and clean water education to prevent disease."'::jsonb,
                    true
                ),
                '{en,initiatives,0}',
                '"Maternal Care & Family Wellness Support"'::jsonb,
                true
            ),
            '{fr,description}',
            '"Nous soutenons les soins maternels, distribuons des colis alimentaires aux familles dans le besoin et offrons une éducation essentielle sur le bien-être et l’eau potable afin de prévenir les maladies."'::jsonb,
            true
        ),
        '{fr,initiatives,0}',
        '"Soins maternels et soutien au bien-être familial"'::jsonb,
        true
    ),
    updated_at = NOW()
WHERE slug = 'health-wellness';

UPDATE blog_posts
SET translations = jsonb_set(
        jsonb_set(
            translations,
            '{en,excerpt}',
            '"Maternal care, clean water systems, nutrition support, and practical health education work best when communities help shape how care is delivered."'::jsonb,
            true
        ),
        '{en,body}',
        '"Healthcare can be difficult to reach when the nearest clinic is hours—or even days—away. Reliable water, preventive care, and nutrition support therefore become essential parts of a community’s health system.\n\nShareHope partners with local providers and leaders on maternal care, water-well maintenance, filtration, hygiene education, and nutrition programs.\n\nThis locally guided approach helps practical resources fit daily life and strengthens the systems communities already trust."'::jsonb,
        true
    ),
    updated_at = NOW()
WHERE slug = 'health-starts-close-to-home';
