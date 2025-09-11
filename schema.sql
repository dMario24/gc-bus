-- Create the routes table
CREATE TABLE routes (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Create the stops table
CREATE TABLE stops (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    latitude FLOAT8,
    longitude FLOAT8,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Create the schedules table to link routes, stops, and times
CREATE TABLE schedules (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    route_id uuid REFERENCES routes(id) ON DELETE CASCADE,
    stop_id uuid REFERENCES stops(id) ON DELETE CASCADE,
    departure_time TIME NOT NULL,
    -- 1 = Monday, 2 = Tuesday, ..., 7 = Sunday
    day_of_week INT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Seed data
-- Create a sample route
INSERT INTO routes (name) VALUES ('Pangyo Internal Shuttle');

-- Get the ID of the created route
WITH route_cte AS (
    SELECT id FROM routes WHERE name = 'Pangyo Internal Shuttle' LIMIT 1
)
-- Create sample stops
INSERT INTO stops (name) VALUES
('Pangyo Station Exit 3'),
('H-Square'),
('NC Soft'),
('Kakao Mobility');

-- Get the IDs of the created stops
WITH stop_ids AS (
    SELECT id, name FROM stops WHERE name IN ('Pangyo Station Exit 3', 'H-Square', 'NC Soft', 'Kakao Mobility')
)
-- Create a schedule for weekdays (Monday to Friday)
INSERT INTO schedules (route_id, stop_id, departure_time, day_of_week)
SELECT
    (SELECT id FROM routes WHERE name = 'Pangyo Internal Shuttle' LIMIT 1),
    si.id,
    '08:00:00'::time,
    d.day
FROM stop_ids si, generate_series(1, 5) AS d(day)
WHERE si.name = 'Pangyo Station Exit 3'
UNION ALL
SELECT
    (SELECT id FROM routes WHERE name = 'Pangyo Internal Shuttle' LIMIT 1),
    si.id,
    '08:05:00'::time,
    d.day
FROM stop_ids si, generate_series(1, 5) AS d(day)
WHERE si.name = 'H-Square'
UNION ALL
SELECT
    (SELECT id FROM routes WHERE name = 'Pangyo Internal Shuttle' LIMIT 1),
    si.id,
    '08:10:00'::time,
    d.day
FROM stop_ids si, generate_series(1, 5) AS d(day)
WHERE si.name = 'NC Soft'
UNION ALL
SELECT
    (SELECT id FROM routes WHERE name = 'Pangyo Internal Shuttle' LIMIT 1),
    si.id,
    '08:15:00'::time,
    d.day
FROM stop_ids si, generate_series(1, 5) AS d(day)
WHERE si.name = 'Kakao Mobility';
