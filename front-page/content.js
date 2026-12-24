/* =====================================================================
   FRONT PAGE – STORIES, TEXTS AND SETTINGS
   You can edit this file without any programming knowledge:
   change only the words between the quotation marks and keep commas and brackets.

   HOW A FACT WORKS
   Every fact has three possible answers (values). Which one is true is different in every game.
     reporter: sees or hears a detail   → clue  (scene = in the picture, says = an eyewitness says it)
     editor:   has a list for the detail → keys (left column) and values (right column, mixed in every game)
   Only both together know the answer. The three clues, keys and says lines belong together (1st to 1st, …).
   If you change the clues of a "scene" fact, the picture in scenes.js has to be changed, too.
   ===================================================================== */

export const CONFIG = {
  roundsPerGame: 2,            // stories per game (players swap roles after each story)
  germanPenaltySeconds: 20,    // "Oops, German!" costs this many seconds
  maxChecks: 3,                // how often the fact checker can say no before the solution is shown
  levels: {
    1: { name: "Local news",    info: "Every eyewitness was really there. You get a tip for every fact.",
         seconds: 540, contradictions: 0, tips: true },
    2: { name: "Breaking news", info: "Some eyewitnesses contradict each other. Find out who you can trust!",
         seconds: 600, contradictions: 2, tips: false }
  },
  papers: {
    quality: { name: "The Pacific Herald", type: "quality newspaper", since: "Facts first – since 1887",
      brief: ["Inform the readers. No feelings, no opinion.", "Longer, formal sentences, often in the passive.", "Name an official source (spokesperson, report, company)."] },
    popular: { name: "The Daily Splash", type: "popular newspaper", since: "You won't believe it!",
      brief: ["Entertain the readers. Show strong feelings!", "Short sentences, questions, exclamation marks.", "Strong adjectives and dramatic words."] }
  },
  parts: {                     // who writes what · fact = the fact that has to be right in this part
    intro:  { name: "Introduction",      by: "reporter", fact: "when" },
    quote:  { name: "Voices",            by: "reporter", fact: "third" },
    body:   { name: "Main part",         by: "editor",   fact: "why" },
    ending: { name: "Ending",            by: "editor",   fact: "next" }
  },
  keyPhrases: {
    reporter: ["In the picture I can see …", "An eyewitness says that …", "He/She told me that …", "What does your list say about … ?"],
    editor:   ["What did the eyewitness say about … ?", "According to the list, …", "Were they really there?", "That's only a rumor."],
    writeReporter: ["Is it true that … ?", "At what time exactly … ?", "It must sound more formal / more emotional.", "Read me your sentence, please."],
    writeEditor:   ["What does our paper want?", "Is this sentence too emotional?", "The report says that …", "Read me your sentence, please."]
  },
  phrases: {
    "Passing on information": ["A fisherman says that …", "She told me that she had seen …", "According to the timetable, …", "The report says that …"],
    "Checking information": ["Did he see it himself?", "Who told you that?", "That can't be right, because …", "The two eyewitnesses contradict each other.", "I don't trust this post. It's only a rumor.", "So it must have happened at …"],
    "Working together": ["Can you describe … in more detail?", "Sorry, could you say that again?", "Let me check.", "Are we sure about that?"]
  },
  glossary: [
    ["eyewitness", "Augenzeuge/-zeugin"], ["rumor", "Gerücht"], ["to contradict each other", "sich widersprechen"], ["to trust", "vertrauen"],
    ["reliable", "zuverlässig"], ["according to", "laut, nach Angaben von"], ["spokesperson", "Sprecher/in"], ["voucher", "Gutschein"],
    ["to rescue", "retten"], ["ranger", "Aufseher/in im Nationalpark"], ["rope", "Seil"], ["power cut", "Stromausfall"], ["squirrel", "Eichhörnchen"], ["wristband", "Armband"],
    ["quality newspaper", "seriöse Zeitung"], ["popular newspaper", "Boulevardzeitung"]
  ],
  /* Level 2: notes of the police about the eyewitnesses */
  reliable:   ["was there from start to finish", "saw everything from close up", "was the first person to call 911", "was standing right next to it"],
  unreliable: ["arrived half an hour after it had happened", "was asleep in a car at the time", "only heard about it on the phone", "was on the other side of town at the time"],
  hearsay:    ["I wasn't there, but my cousin says {r}", "Everybody in town is talking about it. They say {r}", "I saw a post about it. It said {r}"]
};

const COLORS = ["blue", "yellow", "white"];

export const STORIES = [
  {
    id: "boat", place: "Monterey, California", title: "Boat in trouble",
    what: "A whale-watching boat got into trouble at sea. Everybody was rescued.",
    witnesses: ["a fisherman", "a café owner", "a tourist from Ohio", "a harbor worker", "a surfer"],
    facts: {
      who: { q: "Which boat was it?", kind: "scene", values: ["the Sea Breeze", "the Golden Wave", "the Pelican"],
        clue: COLORS.map(c => `The boat is ${c}`), keys: ["blue boat", "yellow boat", "white boat"],
        doc: { title: "Boats in the harbor", look: "list" }, ask: "What color is the boat?", rumor: "it was {v}." },
      when: { q: "When did it happen?", kind: "witness", values: ["9:40 a.m.", "10:25 a.m.", "11:10 a.m."],
        says: ["The ferry to Santa Cruz was just leaving when they called for help.", "The ferry to San Francisco was just leaving when they called for help.", "The ferry to Half Moon Bay was just leaving when they called for help."],
        clue: ["The Santa Cruz ferry was leaving", "The San Francisco ferry was leaving", "The Half Moon Bay ferry was leaving"], keys: ["Santa Cruz", "San Francisco", "Half Moon Bay"],
        doc: { title: "Ferry timetable", look: "time" }, ask: "What else was happening at that moment?", rumor: "it happened at {v}" },
      third: { q: "How many people were rescued?", kind: "scene", values: ["14 people", "23 people", "31 people"],
        clue: ["The lifeboat has the number 12", "The lifeboat has the number 27", "The lifeboat has the number 35"], keys: ["Lifeboat 12", "Lifeboat 27", "Lifeboat 35"],
        doc: { title: "Coast Guard: people on board today", look: "log" }, ask: "What number is on the orange lifeboat?", rumor: "{v} were on the boat." },
      why: { q: "Why did the engine stop?", kind: "witness", values: ["a fishing net was caught in the propeller", "the boat had run out of fuel", "water had got into the engine room"],
        says: ["I spoke to the captain. The display showed error code 3.", "I spoke to the captain. The display showed error code 7.", "I spoke to the captain. The display showed error code 9."],
        clue: ["The display showed error code 3", "The display showed error code 7", "The display showed error code 9"], keys: ["Error 3", "Error 7", "Error 9"],
        doc: { title: "Engine manual: error codes", look: "log" }, ask: "Did anybody talk to the captain?", rumor: "{v}." },
      next: { q: "What did the passengers get?", kind: "witness", values: ["their money back", "a free trip next month", "a free dinner at the harbor restaurant"],
        says: ["All the passengers were holding blue vouchers.", "All the passengers were holding yellow vouchers.", "All the passengers were holding white vouchers."],
        clue: ["The vouchers were blue", "The vouchers were yellow", "The vouchers were white"], keys: ["blue voucher", "yellow voucher", "white voucher"],
        doc: { title: "Memo from the boat company", look: "memo" }, ask: "Did the passengers get anything afterwards?", rumor: "everybody got {v}." }
    },
    text: {
      quality: {
        intro: "A whale-watching boat, {who}, was rescued off Monterey on Saturday after it had got into trouble at {when}.",
        quote: "A Coast Guard spokesperson said that {third} had been brought back to the harbor safely.",
        body: "According to a first report, the engine stopped because {why}. The boat will now be examined by experts.",
        ending: "The company has announced that all the passengers will be given {next}." },
      popular: {
        intro: "What a nightmare! It was {when} when a dream trip turned into pure terror for the passengers of {who}.",
        quote: "“I was shaking all over! {third} on a tiny boat and no land anywhere – I thought we were lost!” cried one passenger.",
        body: "And the shocking reason? The engine died because {why}! Unbelievable!",
        ending: "At least there's a happy ending: every brave passenger gets {next}. Lucky them!" }
    },
    headlines: { quality: "Whale-watching boat rescued off Monterey", popular: "Whale trip from hell!" }
  },
  {
    id: "bear", place: "Lake Tahoe, California", title: "Bear in a supermarket",
    what: "A black bear walked into a supermarket. Nobody was hurt.",
    witnesses: ["a cashier", "a retired teacher", "a truck driver", "a hiker", "a boy with a skateboard"],
    facts: {
      who: { q: "Which bear was it?", kind: "scene", values: ["Rosie, a four-year-old black bear", "Bruno, a six-year-old black bear", "Daisy, a ten-year-old black bear"],
        clue: COLORS.map(c => `The bear has a ${c} tag in its ear`), keys: ["blue ear tag", "yellow ear tag", "white ear tag"],
        doc: { title: "Wildlife database", look: "list" }, ask: "Has the bear got a tag in its ear?", rumor: "it was {v}." },
      when: { q: "When did it happen?", kind: "witness", values: ["6:50 a.m.", "7:35 a.m.", "8:20 a.m."],
        says: ["The bakery van was at the back door when the bear came in.", "The milk truck was at the back door when the bear came in.", "The flower van was at the back door when the bear came in."],
        clue: ["The bakery van was at the back door", "The milk truck was at the back door", "The flower van was at the back door"], keys: ["Bakery", "Milk", "Flowers"],
        doc: { title: "Deliveries this morning", look: "time" }, ask: "What else was happening at that moment?", rumor: "the bear came at {v}" },
      third: { q: "How many customers were inside?", kind: "witness", values: ["14 customers", "23 customers", "31 customers"],
        says: ["Somebody had just bought a birthday cake when we heard the first scream.", "Somebody had just bought a fishing rod when we heard the first scream.", "Somebody had just bought an umbrella when we heard the first scream."],
        clue: ["Somebody had just bought a birthday cake", "Somebody had just bought a fishing rod", "Somebody had just bought an umbrella"], keys: ["birthday cake sold", "fishing rod sold", "umbrella sold"],
        doc: { title: "Store computer: customers inside when …", look: "log" }, ask: "What did people buy just before?", rumor: "there were {v} in the store." },
      why: { q: "How did the bear get in?", kind: "witness", values: ["an automatic door had opened for it", "a door had been left open", "a storm had broken a glass door"],
        says: ["I saw it! The bear used door A.", "I saw it! The bear used door B.", "I saw it! The bear used door C."],
        clue: ["The bear used door A", "The bear used door B", "The bear used door C"], keys: ["Door A", "Door B", "Door C"],
        doc: { title: "Report on the doors", look: "memo" }, ask: "Which door did the bear use?", rumor: "{v}." },
      next: { q: "What happened to the bear?", kind: "scene", values: ["taken to a wildlife center", "released in a forest 40 miles away", "brought to the local zoo"],
        clue: ["The rangers' truck has the number 12", "The rangers' truck has the number 27", "The rangers' truck has the number 35"], keys: ["Truck 12", "Truck 27", "Truck 35"],
        doc: { title: "Rangers: one bear per truck today", look: "log" }, ask: "What number is on the rangers' truck?", rumor: "the bear was {v}." }
    },
    text: {
      quality: {
        intro: "A supermarket at Lake Tahoe was closed on Saturday after {who}, had entered the building at {when}.",
        quote: "A police spokesperson confirmed that {third} had left the store safely through an emergency exit.",
        body: "According to the store, the animal was able to get in because {why}. All the doors have since been checked.",
        ending: "The bear was not hurt and was {next} by rangers on the same day." },
      popular: {
        intro: "Breakfast with a monster! At {when}, terrified shoppers came face to face with {who}!",
        quote: "“There were {third} screaming and running – I have never been so scared!” said one shopper, still in tears.",
        body: "How could this happen? The answer is simple – and scary: {why}! Then the hungry giant went straight for the honey.",
        ending: "And our furry shopper? The big softie was {next}. Bye-bye, bear!" }
    },
    headlines: { quality: "Supermarket closed after visit from bear", popular: "Bear-y scary shopping!" }
  },
  {
    id: "shark", place: "Los Angeles, California", title: "Flying shark",
    what: "A giant balloon shark from a film set broke loose and flew across the city. Nobody was hurt.",
    witnesses: ["a stuntman", "a taxi driver", "a dog walker", "a make-up artist", "a student"],
    facts: {
      who: { q: "Which film was the shark made for?", kind: "scene", values: ["“Shark Academy”", "“King of the Bay”", "“Mr. Fin”"],
        clue: ["The shark is wearing sunglasses", "The shark is wearing a crown", "The shark is wearing a bow tie"], keys: ["shark with sunglasses", "shark with crown", "shark with bow tie"],
        doc: { title: "Film props: balloon sharks", look: "list" }, ask: "What is the shark wearing?", rumor: "the shark belongs to {v}." },
      when: { q: "When did it break loose?", kind: "witness", values: ["2:15 p.m.", "3:05 p.m.", "4:40 p.m."],
        says: ["I was listening to the sports news on Radio Coast when it flew over us.", "I was listening to the quiz show on Radio Coast when it flew over us.", "I was listening to the weather report on Radio Coast when it flew over us."],
        clue: ["The sports news was on the radio", "The quiz show was on the radio", "The weather report was on the radio"], keys: ["Sports news", "Quiz show", "Weather report"],
        doc: { title: "Radio Coast: today's program", look: "time" }, ask: "What else was happening at that moment?", rumor: "it broke loose at {v}" },
      third: { q: "Where did it land?", kind: "scene", values: ["the Ocean View Hotel", "Mission High School", "the Palm Street fire station"],
        clue: ["There's a sun on the roof of the building", "There's a star on the roof of the building", "There's a heart on the roof of the building"], keys: ["sign with a sun", "sign with a star", "sign with a heart"],
        doc: { title: "City map: signs on roofs", look: "list" }, ask: "Is there anything on the roof of the building?", rumor: "it landed on {v}." },
      why: { q: "Why did it break loose?", kind: "witness", values: ["a drone had cut a rope", "rats had damaged a rope", "a rope had not been tied properly"],
        says: ["The problem was rope number 2. It was hanging down.", "The problem was rope number 4. It was hanging down.", "The problem was rope number 6. It was hanging down."],
        clue: ["The problem was rope 2", "The problem was rope 4", "The problem was rope 6"], keys: ["Rope 2", "Rope 4", "Rope 6"],
        doc: { title: "Film company: safety report", look: "memo" }, ask: "Did anybody see the ropes?", rumor: "{v}." },
      next: { q: "How long was the traffic stopped?", kind: "witness", values: ["40 minutes", "two hours", "three and a half hours"],
        says: ["The police closed Ocean Drive. Nothing was moving.", "The police closed Sunset Avenue. Nothing was moving.", "The police closed Garden Street. Nothing was moving."],
        clue: ["Ocean Drive was closed", "Sunset Avenue was closed", "Garden Street was closed"], keys: ["Ocean Drive", "Sunset Avenue", "Garden Street"],
        doc: { title: "Traffic center: how long streets were closed", look: "log" }, ask: "Which street was closed?", rumor: "the traffic was stopped for {v}." }
    },
    text: {
      quality: {
        intro: "A 60-foot balloon shark made for the film {who} was blown across Los Angeles on Saturday after it had broken loose at {when}.",
        quote: "A fire department spokesperson said that the balloon had landed on the roof of {third} and that nobody had been hurt.",
        body: "According to the film company, the accident happened because {why}. From now on, all the ropes will be checked twice a day.",
        ending: "One street had to be closed, and the traffic was stopped for {next}." },
      popular: {
        intro: "Help, a flying shark! At {when}, the giant star of {who} escaped and attacked the skies of L.A.!",
        quote: "“I looked up and saw those huge teeth above {third}! I screamed like crazy!” laughed one eyewitness.",
        body: "And who's to blame for this crazy chaos? You won't believe it: {why}!",
        ending: "The monster fish also caused a monster traffic jam: furious drivers were stuck for {next}!" }
    },
    headlines: { quality: "Balloon shark lands on roof in Los Angeles", popular: "Shark attack from above!" }
  },
  {
    id: "concert", place: "San Diego, California", title: "Lights out",
    what: "The lights went out in the middle of an open-air concert. Nobody was hurt.",
    witnesses: ["a security guard", "a fan from Mexico", "a food truck owner", "a neighbor", "a sound engineer"],
    facts: {
      who: { q: "Who was on stage?", kind: "scene", values: ["Luna Reyes", "Jaden Cole", "the Night Owls"],
        clue: ["There's a piano on the stage", "There's a guitar on the stage", "There are drums on the stage"], keys: ["act with piano", "act with guitar", "act with drums"],
        doc: { title: "Concert program", look: "list" }, ask: "What instrument is on the stage?", rumor: "the star of the show was {v}." },
      when: { q: "When did the lights go out?", kind: "witness", values: ["8:55 p.m.", "9:20 p.m.", "10:05 p.m."],
        says: ["The last number 9 bus was just leaving when everything went dark.", "The last number 14 bus was just leaving when everything went dark.", "The last number 30 bus was just leaving when everything went dark."],
        clue: ["The last number 9 bus was leaving", "The last number 14 bus was leaving", "The last number 30 bus was leaving"], keys: ["Bus 9", "Bus 14", "Bus 30"],
        doc: { title: "Bus timetable: last bus", look: "time" }, ask: "What else was happening at that moment?", rumor: "the lights went out at {v}" },
      third: { q: "How many fans were there?", kind: "scene", values: ["800 fans", "2,500 fans", "4,000 fans"],
        clue: COLORS.map(c => `The flags at the stage are ${c}`), keys: ["blue flags", "yellow flags", "white flags"],
        doc: { title: "Stages and tickets sold", look: "log" }, ask: "What color are the flags at the stage?", rumor: "{v} were there." },
      why: { q: "Why did the power fail?", kind: "witness", values: ["a squirrel had bitten through a cable", "a soft drink had been spilled on a power box", "too many food trucks had been connected"],
        says: ["There was smoke coming out of power box B.", "There was smoke coming out of power box D.", "There was smoke coming out of power box F."],
        clue: ["The smoke came from power box B", "The smoke came from power box D", "The smoke came from power box F"], keys: ["Power box B", "Power box D", "Power box F"],
        doc: { title: "Technical report", look: "memo" }, ask: "Did anybody see smoke?", rumor: "{v}." },
      next: { q: "What did the fans get?", kind: "witness", values: ["their money back", "a ticket for a second concert on Sunday", "a free recording of the show"],
        says: ["The fans were told to keep their blue wristbands.", "The fans were told to keep their yellow wristbands.", "The fans were told to keep their white wristbands."],
        clue: ["The wristbands were blue", "The wristbands were yellow", "The wristbands were white"], keys: ["blue wristband", "yellow wristband", "white wristband"],
        doc: { title: "Memo from the organizers", look: "memo" }, ask: "What did the fans have to keep?", rumor: "every fan got {v}." }
    },
    text: {
      quality: {
        intro: "An open-air concert by {who} was stopped by a power cut in San Diego on Saturday. The lights went out at {when}.",
        quote: "A spokesperson for the city said that all {third} had stayed calm and that nobody had been hurt.",
        body: "According to the technical team, the power failed because {why}. The damage was repaired within an hour.",
        ending: "The organizers have announced that every visitor will be given {next}." },
      popular: {
        intro: "Total darkness! It was {when} when the dream night with {who} turned into a nightmare!",
        quote: "“Suddenly everything was black – and then {third} switched on their phones and sang! I cried!” said one happy fan.",
        body: "The reason for the disaster? You won't believe it: {why}!",
        ending: "But nobody has to be sad: all the fans get {next}. Rock on!" }
    },
    headlines: { quality: "Concert in San Diego stopped by power cut", popular: "Blackout! Fans save concert" }
  }
];
