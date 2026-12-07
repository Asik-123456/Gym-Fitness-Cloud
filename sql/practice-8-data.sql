BEGIN;

LOCK TABLE trainings IN SHARE ROW EXCLUSIVE MODE;

INSERT INTO trainings (name, duration_minutes, description)
SELECT seed.name, seed.duration_minutes, seed.description
FROM (VALUES
    ('Функциональная тренировка', 55, 'Упражнения для развития силы, координации и выносливости.'),
    ('Растяжка', 30, 'Упражнения для развития гибкости и подвижности.')
) AS seed(name, duration_minutes, description)
WHERE NOT EXISTS (
    SELECT 1 FROM trainings WHERE trainings.name = seed.name
)
ORDER BY seed.duration_minutes DESC;

COMMIT;
