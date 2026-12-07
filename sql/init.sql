BEGIN;

CREATE TABLE IF NOT EXISTS trainings (
    id integer GENERATED ALWAYS AS IDENTITY (START WITH 4) PRIMARY KEY,
    name text NOT NULL CHECK (btrim(name) <> ''),
    duration_minutes integer NOT NULL CHECK (duration_minutes > 0),
    description text NOT NULL CHECK (btrim(description) <> '')
);

-- Reserve IDs 1–3 for the initial data. Generated IDs start at 4.
INSERT INTO trainings (id, name, duration_minutes, description)
OVERRIDING SYSTEM VALUE
VALUES
    (1, 'Силовая тренировка', 60, 'Упражнения с гантелями и на тренажёрах.'),
    (2, 'Кардиотренировка', 45, 'Занятие для развития выносливости.'),
    (3, 'Йога', 50, 'Упражнения на гибкость, баланс и дыхание.')
ON CONFLICT (id) DO NOTHING;

COMMIT;
