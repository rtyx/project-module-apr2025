-- Process and insert distinct artist data into the Artist table
WITH SplitArtists AS (SELECT regexp_split_to_table("Artwork"."personListTxt", E'\n|\r|\t') AS artistEntry
                      FROM "Artwork"
                      WHERE "Artwork"."personListTxt" IS NOT NULL),
     ParsedArtists AS (SELECT DISTINCT trim((regexp_matches(artistEntry, '^([^()]+)'))[1])                         AS name,
                                       trim((regexp_matches(artistEntry,
                                                            '\((\*?\d{3,4})\s*[\u2013–-]?\s*(\d{0,4}|\*)?\)'))[1]) AS dateOfBirth,
                                       trim((regexp_matches(artistEntry,
                                                            '\((\*?\d{3,4})\s*[\u2013–-]?\s*(\d{0,4}|\*)?\)'))[2]) AS dateOfDeath
                       FROM SplitArtists),
     FormattedArtists AS (SELECT name,
                                 CASE
                                     WHEN dateOfBirth LIKE '*%' THEN CAST(substring(dateOfBirth FROM 2) AS INT)
                                     ELSE CAST(dateOfBirth AS INT)
                                     END AS dateOfBirth,
                                 CASE
                                     WHEN dateOfDeath IS NOT NULL AND dateOfDeath <> '' AND dateOfDeath <> '*'
                                         THEN CAST(dateOfDeath AS INT)
                                     ELSE NULL
                                     END AS dateOfDeath
                          FROM ParsedArtists)
INSERT
INTO "Artist" (name, "dateOfBirth", "dateOfDeath")
SELECT DISTINCT name,
                dateOfBirth,
                dateOfDeath
FROM FormattedArtists
WHERE name IS NOT NULL
  AND name <> ''
  AND name NOT IN (SELECT name FROM "Artist");