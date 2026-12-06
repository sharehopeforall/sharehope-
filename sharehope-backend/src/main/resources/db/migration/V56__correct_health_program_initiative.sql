UPDATE programs
SET translations = jsonb_set(
        jsonb_set(
            translations,
            '{en,initiatives,2}',
            '"Health Education & Hygiene Workshops"'::jsonb,
            true
        ),
        '{fr,initiatives,2}',
        '"Éducation à la santé et ateliers d''hygiène"'::jsonb,
        true
    ),
    updated_at = NOW()
WHERE slug = 'health-wellness';
