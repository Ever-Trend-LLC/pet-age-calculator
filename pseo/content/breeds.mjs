// Hand-written copy for each dog breed page. Numbers live in the database; only prose lives here.
// about: what is particular about how this breed ages
// watch: changes worth raising with a vet as the dog gets older
// care:  practical advice for this breed
// faqs:  breed-specific questions
export default {
  'labrador-retriever': {
    about: 'Labradors stay puppyish in behavior long after their bodies have finished growing, so owners often misjudge how far along they are. The breed also gains weight easily. Extra pounds load the elbows and hips, and a heavy Lab can look old years before a lean one does.',
    watch: ['Stiffness after rest, especially in the elbows and hips', 'Weight creeping up on the same amount of food', 'A change in bark or noisy breathing on walks', 'New lumps under the skin, which are common and still need checking'],
    care: 'Measure meals with a scale or a cup and count training treats, since a Lab will rarely turn food down. Swap hard ball-chasing for swimming or sniffing walks once the joints start to complain. Yearly lump checks go faster if you keep a simple map of where each one sits.',
    faqs: [
      ['Do fox red, chocolate, and black Labs age differently?', 'This page uses one figure for all Labradors. Coat color does not change the conversion.'],
      ['How much should an older Lab weigh?', 'AKC gives 65–80 lb for males and 55–70 lb for females. Ask your vet to score body condition, because a lean Lab near the bottom of the range usually moves better.'],
    ],
  },
  'golden-retriever': {
    about: 'Goldens go gray around the muzzle early, sometimes by four or five, and the pale face makes them look older than they are. Cancer is a well-known concern in the breed, which is a good reason to learn what your dog normally feels like and to notice what is new.',
    watch: ['Any new lump, or an old one that changes', 'Tiring sooner, or pale gums', 'Skin and ear trouble that keeps coming back', 'Reluctance to jump into the car'],
    care: 'Brush through the feathering weekly and use that time to feel the armpits, belly, and jawline. Dry the ears after every swim. Goldens often hide soreness behind a wagging tail, so compare this month’s walking pace with last year’s instead of judging by mood.',
    faqs: [
      ['Is a gray muzzle a sign my Golden is old?', 'Not by itself. Many Goldens start to gray in early middle age, so use the birth date and the chart above instead of the coat.'],
      ['Do Goldens slow down at a certain age?', 'Many settle at around three and slow again near eight. A sudden drop in energy does not fit that pattern and deserves an exam.'],
    ],
  },
  'german-shepherd-dog': {
    about: 'In German Shepherds, age tends to show at the back end first. Hip and elbow problems are common in the breed, and some older dogs develop a progressive weakness of the hind legs. A subtle change in gait is worth filming, because dogs often move better at the clinic than at home.',
    watch: ['Scuffing or crossing the hind feet', 'Trouble rising on smooth floors', 'Loose stools or weight loss', 'A swollen belly with retching, which is an emergency at any age'],
    care: 'Lay runners across slippery floors and trim the fur between the pads for grip. Frequent short walks keep hind-leg muscle better than one long outing. If feet start to drag, protective boots save the skin while you find the cause. Ask about screening hips and elbows before symptoms begin.',
    faqs: [
      ['Why does my German Shepherd wobble behind?', 'Arthritis, spinal disease, and nerve disease can all look alike from the outside. A vet needs to examine the dog to tell them apart.'],
      ['Do German Shepherds need a special diet as they age?', 'Not automatically. A sensitive gut is common in the breed, so change food slowly and investigate diarrhea that lasts.'],
    ],
  },
  'french-bulldog': {
    about: 'A French Bulldog has a small dog’s weight and a much shorter life expectancy than most small dogs. The flat face is a large part of the reason: breathing takes effort all life long, and heat, excess weight, and age each add to it.',
    watch: ['Louder breathing, or needing longer to recover after play', 'Sleeping badly or waking with a snort', 'Back pain, or a sudden weakness in the hind legs', 'Sore skin in the facial folds'],
    care: 'Walk at dawn or dusk in summer and carry water. A harness keeps pressure off the throat. Ask about airway surgery while the dog is still young enough to benefit, because years of struggling for air cause changes of their own. Block access to high sofas to protect the spine.',
    faqs: [
      ['Is my Frenchie on the small or medium curve?', 'We use medium, because the breed limit of 28 lb sits above our 20 lb cut-off for small dogs. A very small Frenchie would fit the small curve, which adds one less human year for each year after two.'],
      ['Can an old Frenchie fly in the cabin or hold?', 'Many airlines restrict flat-faced breeds in the hold because of breathing risk. Check the airline’s rule and ask your vet about the individual dog.'],
    ],
  },
  bulldog: {
    about: 'Bulldogs have one of the shortest life expectancies of any medium-weight breed, so middle age arrives early. Their heavy front, short muzzle, and deep skin folds all need more care as the dog slows down, and hot days get harder to manage.',
    watch: ['Any increase in breathing noise or effort', 'Red or damp skin in folds and around the tail', 'Dry, sticky, or sore eyes', 'Shorter walks by the dog’s own choice'],
    care: 'Clean and dry facial wrinkles daily, including the pocket above the tail. Provide a cool room with a fan or air conditioning. Because the head is heavy and the chest is wide, low ramps suit Bulldogs better than steps. Keep them slim: breathing improves noticeably with weight loss.',
    faqs: [
      ['Is 8 old for a Bulldog?', 'Yes. Eight years is already inside the typical life expectancy range for the breed, so treat an eight-year-old Bulldog as a senior.'],
      ['Why does my old Bulldog snore more?', 'Weight gain, swelling in the throat, and slack tissue can all narrow the airway. New or louder snoring should be examined.'],
    ],
  },
  'poodle-standard': {
    about: 'The Standard is the only Poodle heavy enough for our large-dog curve. The range AKC prints, 10 to 18 years, is the same for all three Poodle sizes, and larger dogs generally sit in the lower part of a range like that. Our senior age for the Standard may therefore run a little late.',
    watch: ['A swollen belly with retching, which is an emergency', 'Skin flaking or patchy coat loss', 'Low energy with stomach upsets that come and go', 'Cloudy eyes or bumping into things at dusk'],
    care: 'Discuss preventive stomach-tacking with your vet, as deep-chested dogs are prone to bloat. Keep the clip practical in later life: a shorter coat dries quickly and makes skin trouble visible. Standards enjoy learning, so short obedience games are a good substitute for long runs.',
    faqs: [
      ['Do Standard Poodles age faster than Miniatures?', 'In this model, yes, after the second birthday. A Standard adds six human years per year and a Miniature adds four.'],
      ['Are Standard Poodles prone to Addison’s disease?', 'Yes, more than most breeds. Vague, recurring illness with weakness is the usual story, and a blood test can confirm it.'],
    ],
  },
  'poodle-miniature': {
    about: 'Miniature Poodles often stay agile and playful well past ten, which makes slow changes easy to miss. Regular grooming helps here: a dog that is clipped every few weeks gets its skin, teeth, ears, and weight looked at far more often than most.',
    watch: ['Bad breath or dropping food', 'Cloudiness in the eyes or hesitation in the dark', 'Drinking and urinating more', 'Skipping on a hind leg'],
    care: 'Book grooming on a fixed schedule and ask the groomer to report odd smells, warts, or sore spots. Leave a night light near the water bowl if vision is fading, and avoid rearranging furniture. Tooth brushing pays off for a dog likely to need its teeth for fifteen years.',
    faqs: [
      ['Is a 10-year-old Miniature Poodle old?', 'It is close to our senior stage but usually has years ahead. AKC gives a life expectancy of up to 18 years.'],
      ['Do warts on an old Poodle matter?', 'Small skin growths are very common in aging Poodles and most are harmless. Have any that bleed, grow, or bother the dog checked.'],
    ],
  },
  'poodle-toy': {
    about: 'At four to six pounds, a Toy Poodle has very little margin. Losing half a pound is close to a tenth of its body weight, so a kitchen scale tells you more than your eyes do. Dental trouble is the other thing that tends to set the pace of aging in tiny dogs.',
    watch: ['Any weight loss, even a few ounces', 'Loose teeth or chewing on one side', 'A honking cough when excited', 'Limping or carrying a hind leg'],
    care: 'Split food into three or four small meals. Put a step beside the bed and a rail on high furniture, since thin legs break in falls. Knitted sweaters help in winter because little bodies lose warmth quickly. Weigh on baby scales once a fortnight and write the number down.',
    faqs: [
      ['Do Toy Poodles live longer than Standards?', 'AKC prints the same 10 to 18 year range for every Poodle size. Across breeds, smaller dogs do tend to live longer.'],
      ['How fragile are older Toy Poodles?', 'Their bones are fine and a drop from a sofa can cause a fracture. Teach children to sit on the floor before holding one.'],
    ],
  },
  beagle: {
    about: 'A Beagle’s appetite rarely fades with age while its activity does, and the gap turns into weight. The breed comes in two sizes, under 13 inches and 13 to 15 inches, so check which one you have before deciding whether yours is overweight.',
    watch: ['Weight gain despite regular meals', 'Seizures, or odd episodes of staring or twitching', 'Neck or back pain, shown as a hunched posture', 'Ear infections under the heavy ear flaps'],
    care: 'Lock the bin and the pantry. Puzzle feeders and scent trails let a Beagle use its nose without extra calories. Clean the ears after wet walks, and check them by smell as well as sight. Keep a diary with dates if seizures ever occur, since frequency guides treatment.',
    faqs: [
      ['Which curve should a 13-inch Beagle use?', 'This page uses the medium curve for all Beagles. A 13-inch Beagle under 20 lb would fit the small curve, which gives a slightly lower human age after two.'],
      ['Why is my old Beagle howling at night?', 'Hearing loss, pain, needing to go out, and confusion are all possible. Note the times and tell your vet instead of assuming it is habit.'],
    ],
  },
  rottweiler: {
    about: 'Rottweilers keep filling out until two or three and then have a fairly short middle age. With a life expectancy of nine to ten years, the gap between fully mature and senior is only about four years, which is a good reason to set up regular checkups early.',
    watch: ['Limping or a painful bony swelling, which needs prompt attention in this breed', 'Stiff hips, elbows, or knees', 'Tiring easily or fainting', 'A swollen belly with retching, which is an emergency'],
    care: 'Use a thick orthopedic bed, because a hundred pounds on a hard floor wears out elbows. Build strength with slow hill walks. Handle paws, mouth, and belly often during adulthood so that a big senior accepts examination calmly. Ask about X-rays early for any persistent lameness.',
    faqs: [
      ['Is 7 old for a Rottweiler?', 'Yes, it falls at the start of the senior stage on this page. That is earlier than most breeds and normal for a dog this heavy.'],
      ['Why do Rottweilers have a short lifespan?', 'Size is one factor and cancer, especially of bone, is another. Keeping the dog lean is the part an owner can control.'],
    ],
  },
  dachshund: {
    about: 'The long back matters more than the calendar for a Dachshund. Disc disease can strike in early middle age, well before the dog is old, and it can come on within hours. Ramps and a lean waistline do more good when they start young.',
    watch: ['Yelping, trembling, or refusing stairs', 'Wobbling or dragging the hind legs, which is an emergency', 'Weight gain', 'Tartar and bad breath'],
    care: 'Fit a ramp to the couch and the car, and lift with one hand under the chest and the other beneath the hips. Strong core muscles help, so regular level walks beat occasional bursts. Keep nails short for traction. Know the route to an emergency clinic that can image a spine.',
    faqs: [
      ['Do miniature and standard Dachshunds use the same curve?', 'Here, yes. A standard Dachshund above 20 lb could also be placed on the medium curve, which adds one more human year for each year after two.'],
      ['At what age do Dachshunds get back problems?', 'Disc trouble is most often seen between roughly three and seven years. It can appear later too, so spine-safe habits are for life.'],
    ],
  },
  'german-shorthaired-pointer': {
    about: 'German Shorthaired Pointers are built to run all day, and many still try to at ten. Drive hides discomfort: a pointer may work through a sore joint and only show it the next morning. Judge this breed by how it moves after rest.',
    watch: ['Stiffness the morning after a hard run', 'Losing muscle over the thighs', 'A swollen belly with retching, which is an emergency', 'Ear damage or infection in dogs that work in cover'],
    care: 'Warm up with ten minutes on the lead before letting an older pointer run. Scent work and swimming satisfy the same drive with less pounding. The short coat offers little insulation, so a jacket helps on cold mornings. Check feet and ear edges for cuts after time in the field.',
    faqs: [
      ['When should a Shorthair cut back on running?', 'There is no set birthday. Shorten sessions when recovery takes longer than it used to, and ask your vet about any limp.'],
      ['Can a senior German Shorthaired Pointer still hunt?', 'Many do, with half days, softer ground, and rest between outings. Let next-morning stiffness decide how much.'],
    ],
  },
  'pembroke-welsh-corgi': {
    about: 'A Corgi is a medium-weight dog on very short legs. That build puts strain on the back and makes every extra pound count. The breed is also one of those in which older dogs can develop a slow, painless loss of control in the hind legs.',
    watch: ['Worn nails or scuffed toes on the hind feet', 'Hesitating at stairs or the sofa', 'Weight gain under a thick coat', 'Accidents in the house'],
    care: 'Feel for ribs through the coat every month, since fluff hides fat. Teach a “wait” at the bottom of the stairs and carry the dog if the back is sore. Tennis-ball games with sudden twists are harder on a Corgi than herding-style walking. A rear-support harness is useful if the hind legs weaken.',
    faqs: [
      ['Are Corgis small or medium dogs?', 'By height they look small. At up to 30 lb they fall in our medium group, and the age curve follows weight.'],
      ['What is degenerative myelopathy in Corgis?', 'It is a progressive nerve disease of the spinal cord seen in older dogs. It starts with wobbly hind feet and is not painful. A genetic risk test exists.'],
    ],
  },
  'australian-shepherd': {
    about: 'Australian Shepherds straddle our line between medium and large. A 45 lb female and a 65 lb male are both normal, and they would sit on different curves. If your Aussie is settled under 50 lb as a healthy adult, the medium curve is the better match.',
    watch: ['Cloudy eyes or bumping into objects', 'Seizures', 'Hip stiffness after exercise', 'Restlessness at night or seeming lost in familiar rooms'],
    care: 'Keep a job on the schedule, even if it is only finding toys by name. Eye examinations are worthwhile in this breed, and many owners have them from youth. Some Aussies carry a gene, MDR1, that makes certain drugs dangerous, so tell every new clinic whether yours has been tested.',
    faqs: [
      ['Are Mini Aussies covered by this page?', 'No. The figures are for standard Australian Shepherds. For a smaller dog, use the dog age calculator with its adult weight.'],
      ['What is the MDR1 gene in Aussies?', 'It is a mutation that lets some medicines build up in the brain. A cheek swab can detect it, and your vet can then choose safe drugs.'],
    ],
  },
  'yorkshire-terrier': {
    about: 'Teeth are the weak point in a Yorkie. Crowding in a small jaw leads to dental disease early, sometimes by three or four, and a sore mouth can make a middle-aged dog act old. Plenty of Yorkies perk up after dental treatment.',
    watch: ['Bad breath, loose teeth, or pawing at the mouth', 'A honking cough on the lead', 'Vomiting or a sore belly after rich food', 'Skipping on a hind leg'],
    care: 'Brush the teeth daily with a child-sized brush, and expect professional cleanings. Use a chest harness for walks. Keep fatty scraps off the menu because the pancreas is touchy in this breed. Clip the hair away from the eyes so that a dog with fading sight keeps what it has.',
    faqs: [
      ['Is 12 old for a Yorkie?', 'It is a senior by our chart, though well within the typical 11 to 15 year life expectancy. Many still enjoy short daily walks.'],
      ['Why is my old Yorkie losing teeth?', 'Gum disease destroys the bone that holds them. Remaining teeth can often be saved, so see a vet before more loosen.'],
    ],
  },
  boxer: {
    about: 'Boxers act like adolescents until about three, then have a fairly short run of middle age. Heart rhythm problems and tumors are both better known in this breed than in most. Fainting is never just excitement in a Boxer and needs a vet visit.',
    watch: ['Fainting, or collapsing during play', 'New skin lumps of any size', 'Overgrown gums around the teeth', 'Weakness in the hind legs'],
    care: 'Ask for an ECG or a longer heart recording if the dog has ever passed out. Boxers overheat and also chill easily, so plan exercise around the weather. Photograph each skin lump beside a coin to track growth. White Boxers need shade and pet-safe sun protection on pale skin.',
    faqs: [
      ['When does a Boxer calm down?', 'Usually somewhere around three, when it reaches our mature adult stage. Individual dogs vary a lot.'],
      ['Are lumps on an older Boxer dangerous?', 'Some are, and looks are unreliable. Mast cell tumors are well known in the breed, so ask for a needle sample of any new one.'],
    ],
  },
  'cavalier-king-charles-spaniel': {
    about: 'For Cavaliers the heart sets the clock. A leaking mitral valve is extremely common in the breed and often starts as a murmur heard at a routine check, years before any symptom. Yearly listening from a young age is more useful than waiting for the senior label.',
    watch: ['Coughing at night or after lying down', 'Faster breathing while asleep', 'Scratching at the neck without a skin problem', 'Tiring on familiar walks'],
    care: 'Count breaths while your dog sleeps and note the normal rate; a sustained rise is often the first warning of heart failure. Keep weight down to spare the valve. Silky ears trap wax, so clean them gently. Persistent neck scratching may point to a spinal condition, not fleas.',
    faqs: [
      ['My Cavalier has a heart murmur. Does that change its human age?', 'No. The conversion uses only age and size. A murmur is a reason to follow your vet’s monitoring plan, whatever the chart says.'],
      ['What sleeping breathing rate is normal for a Cavalier?', 'Most healthy dogs take fewer than 30 breaths a minute when asleep. Call your vet if yours stays above that.'],
    ],
  },
  'doberman-pinscher': {
    about: 'A Doberman can look like an athlete and have heart disease at the same time. The breed is prone to a weakening of the heart muscle that may show no signs until it is advanced, so vets often suggest heart screening during middle age.',
    watch: ['Fainting or sudden weakness', 'Coughing or fast breathing at rest', 'A stiff neck or wobbly walk', 'Weight gain with a thinning coat and low energy'],
    care: 'Arrange cardiology checks as your vet suggests and record the results from year to year. Keep lead walks regular and avoid collar corrections, as the neck can be a weak area. A fleece coat helps, since Dobermans carry little fat. Know whether your dog has been tested for a bleeding disorder before surgery.',
    faqs: [
      ['At what age should a Doberman’s heart be checked?', 'Ask your vet, since advice depends on family history. Screening is usually discussed well before the senior stage.'],
      ['What is von Willebrand disease?', 'It is an inherited clotting problem found in many Dobermans. Testing before an operation lets the surgeon prepare.'],
    ],
  },
  'great-dane': {
    about: 'A Great Dane is still growing at 18 months and may be a senior before its seventh birthday. Giant breeds pack a whole adult life into a few years, so plans that wait for “old age” tend to arrive late. Ramps, rugs, and raised beds are worth having by four or five.',
    watch: ['A swollen belly with retching, which is an emergency', 'Wobbling or trouble with the neck', 'Limping with a bony swelling', 'Coughing or fainting'],
    care: 'Raise the sleeping area only slightly and pad it deeply. Ask about stomach-tacking, often done at the same time as neutering. Practice stepping onto a ramp while the dog is young, because nobody can lift an unwilling Dane into a car. Feed two or three meals instead of one large bowl.',
    faqs: [
      ['Why do Great Danes live such short lives?', 'Larger breeds tend to have shorter lives, and the Dane is close to the top of the size range. The exact biological reasons are still being studied.'],
      ['Is a 5-year-old Great Dane middle-aged?', 'Yes. With a typical life of 7–10 years, five is past the halfway point, even though the dog may still act young.'],
    ],
  },
  'miniature-schnauzer': {
    about: 'Miniature Schnauzers are sturdy small dogs whose usual later-life problems are internal and do not show from the outside. High blood fats, pancreatitis, bladder stones, and diabetes all turn up more in this breed, so blood and urine tests earn their place early.',
    watch: ['Drinking or urinating more', 'Straining to urinate, or blood in the urine', 'Vomiting with a hunched, sore belly', 'Cloudy eyes'],
    care: 'Stick to a low-fat diet and say no to table scraps. Encourage drinking with several bowls or a fountain, which helps flush the bladder. Wash and dry the beard after meals. Fasting blood fats and a urine sample are useful additions to the yearly visit.',
    faqs: [
      ['Does this chart work for Standard or Giant Schnauzers?', 'No, they are separate breeds. Use the dog age calculator and pick the size that matches their adult weight.'],
      ['Why is pancreatitis common in Schnauzers?', 'Many have naturally high blood fats, which is thought to raise the risk. A fatty treat can be enough to set it off.'],
    ],
  },
  'siberian-husky': {
    about: 'Huskies tend to be lean and active into their teens, and they are among the longer-lived dogs of their weight. Eyes are the usual concern. A thick double coat also hides weight loss, so run your hands along the ribs and do not rely on looks.',
    watch: ['Cloudy, red, or painful eyes', 'Crusting around the eyes and mouth', 'Weight loss under the coat', 'A thin, dull coat with low energy'],
    care: 'Keep the harness on and the fence checked, because old Huskies still wander. They cope with snow much better than with summer heat. Protect pale noses from sun. If crusts form near the lips or eyelids, ask about zinc, which some northern-breed dogs absorb poorly.',
    faqs: [
      ['Is 10 old for a Husky?', 'It is just into the senior stage here. With a 12 to 14 year life expectancy, many ten-year-old Huskies are still keen to run.'],
      ['Do Huskies eat less as they get older?', 'They are efficient eaters at every age and may skip a meal. Skipping several, or losing weight, is different and needs a check.'],
    ],
  },
  'shih-tzu': {
    about: 'AKC gives the Shih Tzu a very wide life expectancy, 10 to 18 years, so treat the senior age here as a midpoint and no more. Large, exposed eyes and a short muzzle need attention throughout life and more of it with age.',
    watch: ['Squinting, redness, or a cloudy patch on the eye, which needs same-day care', 'Louder breathing', 'Loose or missing teeth', 'Reluctance to jump, or back pain'],
    care: 'Wipe around the eyes daily and keep lubricating drops handy if your vet recommends them. Short haircuts are kinder than floor-length coats on a dog that sleeps more. Nap spots away from sunlit windows help with heat. Crowded teeth need a dental exam every year.',
    faqs: [
      ['How old is a 15-year-old Shih Tzu in human years?', 'About 76 on our small-dog curve. That is comfortably inside the breed’s typical range.'],
      ['Why are my old Shih Tzu’s eyes cloudy?', 'A bluish haze from normal aging, cataracts, dry eye, and ulcers can look similar. Redness or squinting makes it urgent.'],
    ],
  },
  'boston-terrier': {
    about: 'Boston Terriers come in a broad weight range for a small breed, from 12 to 25 pounds. Those above 20 lb could sit on either of our two smaller curves. Like other flat-faced dogs, they find heat and weight gain harder as they age.',
    watch: ['Cloudy eyes or a bluish haze', 'Noisy breathing or overheating', 'Circling, head tilting, or seizures', 'A wobbling kneecap or skipping gait'],
    care: 'Bring a water bottle and turn back early in warm weather. Place a rug where the dog lands after jumping down. Prominent eyes are easily scratched, so clear thorny plants from the garden. Head tilts, circling, or a first seizure in an older Boston call for a prompt neurological exam.',
    faqs: [
      ['Is my 22 lb Boston on the right curve?', 'Either is defensible. The medium curve adds one more human year for each year after two, so at ten years the gap is eight human years.'],
      ['Are Boston Terriers healthy in old age?', 'Many are. Eyes, airways, and knees are the parts to keep an eye on, and staying slim helps the last two.'],
    ],
  },
  pomeranian: {
    about: 'A Pomeranian’s coat keeps it looking young. Underneath, the things that change are the teeth, the windpipe, and the knees. A harness instead of a collar is an easy switch at any age and spares the throat.',
    watch: ['A dry, honking cough', 'Thinning fur on the body with a normal head coat', 'Loose teeth', 'Holding up a hind leg for a few steps'],
    care: 'Offer dental chews sized for toy breeds and brush in between. Avoid shaving the double coat, which may regrow patchily. Put non-slip stairs at the bed. Calm greetings reduce coughing fits in a dog with a soft windpipe. Ask for thyroid and hormone tests if fur thins evenly on both sides.',
    faqs: [
      ['Is a 9-year-old Pomeranian a senior?', 'Not quite by our breed figure. Regular dental and heart checks are still sensible at that age.'],
      ['What is the goose-honk cough in Pomeranians?', 'It often points to a collapsing windpipe, which is common in toy breeds. Medication, weight control, and a harness usually help.'],
    ],
  },
  chihuahua: {
    about: 'Chihuahuas have the highest minimum life expectancy of the breeds on this site, so an eight-year-old is middle-aged. Many of the changes blamed on age in this breed, such as fussiness about food or a short temper, come from sore teeth.',
    watch: ['Dropping food or refusing kibble', 'Coughing, especially at night', 'Shivering with weakness, which can mean low blood sugar', 'Stiff or slipping kneecaps'],
    care: 'Warm the food slightly to bring out the smell and soften it when teeth are missing. Offer blankets to burrow under. Keep meals regular, because tiny dogs run low on fuel sooner. Nail trims every few weeks matter more for a pet that walks mostly indoors.',
    faqs: [
      ['How old is a 15-year-old Chihuahua in human years?', 'About 76. It is in the middle of the 14 to 16 year life expectancy AKC gives for the breed.'],
      ['Can a Chihuahua live to 20?', 'It is uncommon but reported. The typical figure is 14 to 16 years, and good teeth and a healthy heart improve the odds.'],
    ],
  },
  'border-collie': {
    about: 'Border Collies are quick to learn and quick to notice when a routine changes, so mental decline often shows before physical decline. Missed cues, new anxieties, and broken sleep are easier to spot in a dog that used to be so precise.',
    watch: ['Missing familiar cues, or new night-time restlessness', 'Sensitivity to noise that was not there before', 'Hip stiffness after work or play', 'Hearing loss'],
    care: 'Teach hand signals before hearing fades, since a dog that works by whistle loses a lot when it goes. Use nosework or trick training on rest days. Stick to a predictable evening routine. Like Aussies, some Collies carry the MDR1 mutation, so mention testing before new medication.',
    faqs: [
      ['Should an older Border Collie stop working or competing?', 'Most do better with less of it than with none. Cut jumping and tight turns first, and keep the problem-solving going.'],
      ['How do I spot dementia in a Border Collie?', 'Look for staring at walls, getting stuck behind furniture, pacing after dark, or forgetting house training. Pain and sight loss can mimic it.'],
    ],
  },
  'bernese-mountain-dog': {
    about: 'The Bernese has a short life expectancy even for a giant breed, and cancer is a large part of why. A senior Bernese is often only six or seven. Families who know this in advance tend to schedule checkups sooner and postpone less.',
    watch: ['Loss of appetite or weight', 'Limping or general soreness', 'Pale gums or sudden weakness', 'New lumps or swollen glands'],
    care: 'Schedule twice-yearly exams from about five and ask what cancer screening makes sense. Give the coat a thorough comb each week and feel beneath it as you go. Shade, cool tiles, and early walks matter from spring onwards. Help with stairs before the dog asks, as elbows are a weak point.',
    faqs: [
      ['Is 6 old for a Bernese Mountain Dog?', 'It is on the edge of senior here. Six is a sensible age to move to more frequent checkups.'],
      ['What is histiocytic sarcoma?', 'It is an aggressive cancer seen far more often in Bernese than in most breeds. Early signs are vague: tiredness, weight loss, or lameness.'],
    ],
  },
  pug: {
    about: 'Sources disagree on how long Pugs live. AKC gives 13 to 15 years, while a large UK study found a median of 11.6. Our senior age follows the AKC range, so many Pugs will benefit from senior-style checks a year or two earlier than the chart says.',
    watch: ['Noisier breathing or poor sleep', 'Dark patches or cloudiness on the eyes', 'Weight gain', 'Wobbling or scuffing the hind feet'],
    care: 'Weigh monthly, because a pug can gain two pounds before anyone notices. Clean the nose roll and check the corneas in good light. Choose a fan-cooled room over a walk when it is hot. Nail care is easily forgotten on a couch-loving dog, yet long claws worsen a weak hind gait.',
    faqs: [
      ['Why do lifespan figures for Pugs differ so much?', 'They come from different sources. AKC prints a typical range for the breed, and the UK study used records from more than half a million dogs of many breeds.'],
      ['Why is my old Pug walking oddly?', 'Spinal problems that cause scuffed hind feet are recognized in the breed. They are often painless, so do not wait for crying.'],
    ],
  },
  maltese: {
    about: 'Maltese age gracefully on the outside, since a white coat hides graying completely. Look at the mouth, the eyes, and how the dog breathes when asleep. In a dog under seven pounds, small changes in weight and appetite count for a lot.',
    watch: ['Bad breath or a drop in appetite', 'A cough, or fast breathing during sleep', 'Tear staining that suddenly worsens', 'Shaking or trembling'],
    care: 'Keep the hair short around the mouth and rear for hygiene. Place washable pads near the bed if the night is too long for an aging bladder. A soft brush and lukewarm baths suit thinning skin. Record heart murmurs with their grade so you can see change between visits.',
    faqs: [
      ['Do Maltese go gray?', 'You will not see it in a white coat. Use the birth date, and have a vet look at the teeth and eyes if the date is unknown.'],
      ['Why does my old Maltese shake?', 'Cold, pain, fear, low blood sugar, and a treatable tremor condition are all possible. Film an episode and show your vet.'],
    ],
  },
  'cocker-spaniel': {
    about: 'Ears and eyes decide how comfortable an older Cocker is. Long, heavy ear flaps trap moisture, and years of low-grade infection can leave a dog hard of hearing and sore. This page covers the American Cocker Spaniel; the English Cocker is a separate, slightly larger breed.',
    watch: ['Head shaking, odor, or pain around the ears', 'Cloudy or red eyes', 'Greasy, itchy skin', 'A new cough or tiring easily'],
    care: 'Clip under the ear flaps to let air in and clean with a product your vet approves. Snoods keep ears out of the food bowl. Eye pressure tests are quick and can catch glaucoma before sight is lost. Medicated baths settle oily skin better than frequent ordinary shampoo.',
    faqs: [
      ['Does this chart fit an English Cocker Spaniel?', 'The size group is the same, so the human-year figures carry over. The life expectancy and senior age here are for the American breed.'],
      ['Why do older Cockers smell?', 'Usually ears, skin, lip folds, or teeth. Each is treatable, so find which one it is instead of bathing more often.'],
    ],
  },
  mastiff: {
    about: 'The Mastiff has the lowest starting point of any breed here: AKC’s life expectancy begins at six years. It is also one of the slowest to finish growing. That leaves only a few years of settled adulthood between puppy and senior.',
    watch: ['A swollen belly with retching, which is an emergency', 'Limping with a bony swelling', 'Difficulty getting up from the floor', 'Pressure sores on the elbows'],
    care: 'Put foam mattresses in every room the dog uses. Keep growth slow in puppyhood and the waist visible in adulthood; both spare joints later. Plan how two people would move a 200-pound patient. Wipe drool from chin creases to prevent sores. Ask about stomach-tacking at neutering age.',
    faqs: [
      ['Does this page cover Bullmastiffs or Cane Corsos?', 'No. The figures are for the breed AKC calls the Mastiff, often known as the English Mastiff.'],
      ['How do you lift an old Mastiff that cannot stand?', 'Use a full-body harness or a strong blanket as a sling, with a person at each end. Practice before you need it.'],
    ],
  },
};
