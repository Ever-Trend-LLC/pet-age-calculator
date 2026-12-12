-- One photo per breed page from Wikimedia Commons, 960 px WebP. Each was checked by eye. Safe to re-run.

INSERT INTO image (breed_id, file_path, origin_url, author, license, alt, width, height)
SELECT s.id, v.file_path, v.origin_url, v.author, v.license, v.alt, v.width, v.height
FROM (VALUES
  ('poodle-toy', 'assets/images/breeds/poodle-toy.webp', 'https://commons.wikimedia.org/wiki/File:White_Toy_poodle.jpg', 'Harpagornis', 'CC BY-SA 4.0', 'White Toy Poodle standing, wearing a blue harness', 960, 640),
  ('australian-shepherd', 'assets/images/breeds/australian-shepherd.webp', 'https://commons.wikimedia.org/wiki/File:Australian_Shepherd_red_merle_portrait_Canon_EOS_700D_Pentacon_200mm_f4.jpg', 'Gerrit Werner Sonka', 'CC BY 4.0', 'Red merle Australian Shepherd in profile', 960, 640),
  ('beagle', 'assets/images/breeds/beagle.webp', 'https://commons.wikimedia.org/wiki/File:Beagle_in_Viroinval_(DSC04556).jpg', 'Trougnouf (Benoit Brummer)', 'CC BY 4.0', 'Beagle with a white face lying in grass, wearing a red harness', 960, 619),
  ('bernese-mountain-dog', 'assets/images/breeds/bernese-mountain-dog.webp', 'https://commons.wikimedia.org/wiki/File:3-BerneseMountainDogInGrass.jpg', 'FriendlyToaster', 'CC BY 4.0', 'Bernese Mountain Dog standing on grass', 960, 640),
  ('border-collie', 'assets/images/breeds/border-collie.webp', 'https://commons.wikimedia.org/wiki/File:BORDER_COLLIE,_Simaro_Million_Dollar_Baby_(24290879465)_2.jpg', 'Svenska Mässan', 'CC BY 4.0', 'Black and white Border Collie standing in profile at a show', 960, 695),
  ('boston-terrier', 'assets/images/breeds/boston-terrier.webp', 'https://commons.wikimedia.org/wiki/File:Ocho_Boston_Terrier.jpg', 'Wikipedro', 'CC BY 4.0', 'Black and white Boston Terrier lying down', 960, 638),
  ('boxer', 'assets/images/breeds/boxer.webp', 'https://commons.wikimedia.org/wiki/File:Deutscher_Boxer_Elmo_vom_Freudenreich,_liegend.jpg', 'OleNeitzel', 'CC BY 4.0', 'Brindle Boxer lying in grass', 960, 640),
  ('bulldog', 'assets/images/breeds/bulldog.webp', 'https://commons.wikimedia.org/wiki/File:Racib%C3%B3rz_2007_082.jpg', 'Pleple2000', 'CC BY-SA 3.0', 'Tan and white Bulldog standing on grass', 960, 640),
  ('cavalier-king-charles-spaniel', 'assets/images/breeds/cavalier-king-charles-spaniel.webp', 'https://commons.wikimedia.org/wiki/File:Cavalier_King_Charles_Spaniel_(49687542022).jpg', 'Chris Hunkeler', 'CC BY-SA 2.0', 'Tricolor Cavalier King Charles Spaniel seen from above', 960, 720),
  ('chihuahua', 'assets/images/breeds/chihuahua.webp', 'https://commons.wikimedia.org/wiki/File:Chihuahua_Long-haired_cream.jpg', 'Canarian', 'CC BY-SA 4.0', 'Cream long-haired Chihuahua standing in profile', 960, 812),
  ('cocker-spaniel', 'assets/images/breeds/cocker-spaniel.webp', 'https://commons.wikimedia.org/wiki/File:American_Cocker_Spaniel_portrait..jpg', 'Paul Keleher', 'CC BY 2.0', 'Face of an American Cocker Spaniel with long curly ears', 960, 768),
  ('dachshund', 'assets/images/breeds/dachshund.webp', 'https://commons.wikimedia.org/wiki/File:Teckel_-_39.jpg', 'Medium69 (William Crochot)', 'CC BY-SA 4.0', 'Wire-haired Dachshund sitting on sand', 960, 640),
  ('french-bulldog', 'assets/images/breeds/french-bulldog.webp', 'https://commons.wikimedia.org/wiki/File:French_bulldog_in_life_jacket.jpg', 'W.carter', 'CC0', 'French Bulldog in a red life jacket standing in water', 960, 640),
  ('german-shepherd-dog', 'assets/images/breeds/german-shepherd-dog.webp', 'https://commons.wikimedia.org/wiki/File:20110425_German_Shepherd_Dog_8505.jpg', 'Jakub Hałun', 'CC BY-SA 4.0', 'Black and tan German Shepherd lying on grass', 960, 638),
  ('german-shorthaired-pointer', 'assets/images/breeds/german-shorthaired-pointer.webp', 'https://commons.wikimedia.org/wiki/File:German_Shorthaired_PointerMiedzynarodowa_wystawa_psow_rasowych_rybnik_kamien_pazdziernik_2011_15.jpg', 'Lilly_M', 'CC BY-SA 3.0', 'German Shorthaired Pointer lying on a lawn', 960, 640),
  ('golden-retriever', 'assets/images/breeds/golden-retriever.webp', 'https://commons.wikimedia.org/wiki/File:D%C3%BClmen,_Hausd%C3%BClmen,_Golden_Retriever_--_2022_--_6055.jpg', 'Dietmar Rabich', 'CC BY-SA 4.0', 'Pale Golden Retriever looking up', 960, 720),
  ('great-dane', 'assets/images/breeds/great-dane.webp', 'https://commons.wikimedia.org/wiki/File:3054-Great-Dane_(20473150946).jpg', 'localpups', 'CC BY 2.0', 'Fawn Great Dane with cropped ears', 960, 735),
  ('labrador-retriever', 'assets/images/breeds/labrador-retriever.webp', 'https://commons.wikimedia.org/wiki/File:Portrait_of_a_labrador_retriever.jpg', 'Dktue', 'CC0', 'Chocolate Labrador Retriever looking up', 960, 640),
  ('maltese', 'assets/images/breeds/maltese.webp', 'https://commons.wikimedia.org/wiki/File:01_AKC_Maltese_Dog_Show_2013.jpg', 'SheltieBoy', 'CC BY 2.0', 'Two white Maltese with topknots at a dog show', 960, 700),
  ('mastiff', 'assets/images/breeds/mastiff.webp', 'https://commons.wikimedia.org/wiki/File:English_Mastiff_at_Cow_Palace_Dog_Show_(4320429281).jpg', 'Fido Factor', 'CC BY-SA 2.0', 'Head of a fawn English Mastiff with a black mask', 960, 640),
  ('miniature-schnauzer', 'assets/images/breeds/miniature-schnauzer.webp', 'https://commons.wikimedia.org/wiki/File:Miniature_Schnauzer_on_grass,_Short_Summer_Cut_(Named_%22Fox%22_or_%22Mr._Sir%22).jpg', 'Psiberfunk', 'CC BY-SA 4.0', 'Gray Miniature Schnauzer with a short summer clip', 960, 640),
  ('pembroke-welsh-corgi', 'assets/images/breeds/pembroke-welsh-corgi.webp', 'https://commons.wikimedia.org/wiki/File:Tan_Pembroke_Welsh_Corgi.jpg', 'Mrkoww', 'CC BY 4.0', 'Tan and white Pembroke Welsh Corgi in profile', 960, 640),
  ('pomeranian', 'assets/images/breeds/pomeranian.webp', 'https://commons.wikimedia.org/wiki/File:Pomeranian_profile.jpg', 'Горбунова М.С.', 'CC BY-SA 4.0', 'Orange Pomeranian in profile', 960, 636),
  ('poodle-miniature', 'assets/images/breeds/poodle-miniature.webp', 'https://commons.wikimedia.org/wiki/File:A_Miniature_Poodle.jpg', 'daveynin', 'CC BY 2.0', 'Gray Miniature Poodle looking up', 960, 640),
  ('pug', 'assets/images/breeds/pug.webp', 'https://commons.wikimedia.org/wiki/File:Pug_-_1_year_Old.jpg', 'Augustus Binu', 'CC BY-SA 3.0', 'One-year-old fawn Pug in a red harness', 960, 640),
  ('rottweiler', 'assets/images/breeds/rottweiler.webp', 'https://commons.wikimedia.org/wiki/File:Rottweiler_-52773841920.jpg', 'mar_qs', 'CC0', 'Rottweiler lying on grass', 960, 642),
  ('siberian-husky', 'assets/images/breeds/siberian-husky.webp', 'https://commons.wikimedia.org/wiki/File:3217-siberian-husky-dog_(20314366700).jpg', 'localpups', 'CC BY 2.0', 'Copper-red and white Siberian Husky', 960, 646),
  ('yorkshire-terrier', 'assets/images/breeds/yorkshire-terrier.webp', 'https://commons.wikimedia.org/wiki/File:Yorkshire_terrier_dog_03.jpg', 'Roxyuru', 'CC BY-SA 4.0', 'Yorkshire Terrier lying on the arm of a sofa', 960, 720),
  ('doberman-pinscher', 'assets/images/breeds/doberman-pinscher.webp', 'https://commons.wikimedia.org/wiki/File:Doberman_Pinscher_red_standing.jpg', 'John Adams', 'CC BY-SA 2.0', 'Brown Doberman Pinscher standing in tall grass', 960, 640),
  ('poodle-standard', 'assets/images/breeds/poodle-standard.webp', 'https://commons.wikimedia.org/wiki/File:Poodle,_white_standard_02.jpg', 'Sagaciousphil', 'CC BY-SA 3.0', 'White Standard Poodle in a show clip', 960, 720),
  ('shih-tzu', 'assets/images/breeds/shih-tzu.webp', 'https://commons.wikimedia.org/wiki/File:Shih_Tzu_Dog_In_Iran,_Canon_Photography,_Mostafa_Meraji_02.jpg', 'Mostafameraji', 'CC0', 'White and tan Shih Tzu looking up', 960, 640)
) AS v(slug, file_path, origin_url, author, license, alt, width, height)
JOIN breed s ON s.slug = v.slug
ON CONFLICT (file_path) DO UPDATE SET origin_url = EXCLUDED.origin_url, author = EXCLUDED.author, license = EXCLUDED.license,
  alt = EXCLUDED.alt, width = EXCLUDED.width, height = EXCLUDED.height;
