-- Photos from Wikimedia Commons, resized to 960 px and converted to WebP. Each was checked by eye.
-- Safe to re-run.

INSERT INTO image (species_id, file_path, origin_url, author, license, alt, width, height)
SELECT s.id, v.file_path, v.origin_url, v.author, v.license, v.alt, v.width, v.height
FROM (VALUES
  ('ball-python', 'assets/images/pets/ball-python.webp', 'https://commons.wikimedia.org/wiki/File:Python-regius-kopf-k%C3%B6nigspython.jpg', 'Holger Krisp', 'CC BY 3.0', 'Head of a ball python with dark brown and tan markings', 960, 686),
  ('bearded-dragon', 'assets/images/pets/bearded-dragon.webp', 'https://commons.wikimedia.org/wiki/File:Pogona_vitticeps_close-up_2009_G3.jpg', 'George Chernilevsky', 'PD', 'Bearded dragon standing on sand', 960, 640),
  ('box-turtle', 'assets/images/pets/box-turtle.webp', 'https://commons.wikimedia.org/wiki/File:Terrapene_carolina_ssp._carolina_-_Eastern_Box_Turtle_(6-01-23)_01.jpg', 'Jasper Shide', 'CC0', 'Eastern box turtle with a yellow-patterned shell in grass', 960, 640),
  ('budgie', 'assets/images/pets/budgie.webp', 'https://commons.wikimedia.org/wiki/File:Melopsittacus_undulatus_-_Vogelpark_Steinen_02.jpg', 'H. Zell', 'CC BY-SA 3.0', 'Two green and yellow budgies side by side', 960, 660),
  ('chinchilla', 'assets/images/pets/chinchilla.webp', 'https://commons.wikimedia.org/wiki/File:Chinchilla_lanigera1.jpg', 'Trurl66', 'PD', 'Gray chinchilla in profile', 960, 639),
  ('corn-snake', 'assets/images/pets/corn-snake.webp', 'https://commons.wikimedia.org/wiki/File:Kornnatter_(Pantherophis_guttatus),_Seitenansicht.jpg', 'Peter Paplanus', 'CC BY 2.0', 'Corn snake coiled on mossy ground', 960, 624),
  ('degu', 'assets/images/pets/degu.webp', 'https://commons.wikimedia.org/wiki/File:Octodontidae_Octodon_degus_1.2.jpg', 'NasserHalaweh', 'CC BY-SA 4.0', 'Group of degus resting on a log', 960, 720),
  ('gerbil', 'assets/images/pets/gerbil.webp', 'https://commons.wikimedia.org/wiki/File:Meriones_unguiculatus_(wild).jpg', 'Alastair Rae from London, United Kingdom', 'PD', 'Mongolian gerbil standing upright', 960, 640),
  ('guinea-pig', 'assets/images/pets/guinea-pig.webp', 'https://commons.wikimedia.org/wiki/File:Cobaya_(Cavia_porcellus),_Tierpark_Hellabrunn,_M%C3%BAnich,_Alemania,_2012-06-17,_DD_01.JPG', 'Diego Delso', 'CC BY-SA 3.0', 'Black, white, and orange guinea pig on grass', 960, 622),
  ('hamster', 'assets/images/pets/hamster.webp', 'https://commons.wikimedia.org/wiki/File:Golden_hamster.jpg', 'Hathorhamstery', 'CC BY-SA 4.0', 'Golden Syrian hamster on a piece of wood', 960, 638),
  ('iguana', 'assets/images/pets/iguana.webp', 'https://commons.wikimedia.org/wiki/File:Iguana_V.jpg', 'Rjcastillo', 'CC BY-SA 3.0', 'Iguana resting on a rock beside water', 960, 638),
  ('rabbit', 'assets/images/pets/rabbit.webp', 'https://commons.wikimedia.org/wiki/File:Conejo_com%C3%BAn_(Oryctolagus_cuniculus),_Tierpark_Hellabrunn,_M%C3%BAnich,_Alemania,_2012-06-17,_DD_02.JPG', 'Diego Delso', 'CC BY-SA 3.0', 'White and black rabbit drinking from a bowl', 960, 704),
  ('sugar-glider', 'assets/images/pets/sugar-glider.webp', 'https://commons.wikimedia.org/wiki/File:Petaurus_breviceps_(sugar_glider).jpg', 'Unknown author', 'CC0', 'Sugar glider eating on a branch', 960, 636),
  ('rat', 'assets/images/pets/rat.webp', 'https://commons.wikimedia.org/wiki/File:Fancy_rat_blaze.jpg', 'AlexK100', 'CC BY-SA 2.0', 'Black and white fancy rat', 960, 640),
  ('mouse', 'assets/images/pets/mouse.webp', 'https://commons.wikimedia.org/wiki/File:Fancy_mice.jpg', 'Polarqueen', 'CC BY-SA 3.0', 'Four fancy mice huddled in a shelter', 960, 533)
) AS v(slug, file_path, origin_url, author, license, alt, width, height)
JOIN species s ON s.slug = v.slug
ON CONFLICT (file_path) DO UPDATE SET origin_url = EXCLUDED.origin_url, author = EXCLUDED.author, license = EXCLUDED.license,
  alt = EXCLUDED.alt, width = EXCLUDED.width, height = EXCLUDED.height;
