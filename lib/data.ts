export type Candidate = {
  id: string;
  name: string;
  age: number;
  distanceMiles: number;
  job: string;
  bio: string;
  interests: string[];
  photo: string;
  fallback: string;
  verified: boolean;
  opener: string;
};

export const skeeter = {
  id: "skeeter",
  name: "Skeeter",
  lastName: "Tinseltoe",
  age: 19,
  location: "North Pole Heights",
  job: "Retired. Gold Cat Statue Magnate.",
  photos: [
    "/skeeter/skeeter-cash.png",
    "/skeeter/skeeter-jet.png",
    "/skeeter/skeeter-rolls.png",
    "/skeeter/skeeter-rooftop.png",
  ],
  tagline: "dude i literally have like millions of dollars bro",
  bio: `ok so like, basically bro, i used to just be a regular elf doing the whole toy thing, but then dude i found out people will pay INSANE money for these gold cat statues, like my grandma had a bunch in her attic and i sold em and now i have like, millions dude. millions.

so like, i'm not braggin bro but i do not work anymore. i play Warzone like 14 hours a day, that's just my life now dude.

anyway what i'm lookin for is like, a fine female elf who will clean my room. that's it bro. like my room is NASTY, there's energy drink cans everywhere and i genuinely cannot see the floor dude. and like, i'm not gonna clean it bro, i have millions.

in exchange i will buy you a bunch of girl stuff. like whatever girl stuff is, bro, i'll buy all of it. purses and the little candles and stuff. just say the word dude.`,
  lookingFor: "a fine female that will clean my room",
  offers: ["unlimited girl stuff", "the gold cat money", "i'll leave you alone mostly"],
  stats: [
    { label: "net worth", value: "$4.2M (gold cats)" },
    { label: "K/D ratio", value: "1.04" },
    { label: "room status", value: "nasty" },
    { label: "chores done", value: "0" },
  ],
  interests: ["Warzone", "Energy Drinks", "Gold Cats", "Not Working", "Monster Trucks", "Naps"],
};

export const candidates: Candidate[] = [
  {
    id: "tinsel",
    name: "Tinsel",
    age: 21,
    distanceMiles: 2,
    job: "Ribbon & Bow Specialist, Wrapping Dept.",
    bio: "Looking for something real. I like long walks through the snowdrifts, hot cocoa, and a man who knows where his hamper is.",
    interests: ["Cocoa", "Skiing", "Candles", "Honesty"],
    photo: "/candidates/tinsel.png",
    fallback: "/candidates/tinsel.svg",
    verified: true,
    opener: "hey! cute jet. is that yours or a rental",
  },
  {
    id: "noelle",
    name: "Noelle",
    age: 23,
    distanceMiles: 5,
    job: "Head Baker, Sugarplum Division",
    bio: "I bake. I don't clean. Please read that twice before swiping.",
    interests: ["Baking", "Vinyl", "Boundaries", "Cardio"],
    photo: "/candidates/noelle.png",
    fallback: "/candidates/noelle.svg",
    verified: true,
    opener: "so what exactly do you do all day",
  },
  {
    id: "pepper",
    name: "Pepper",
    age: 20,
    distanceMiles: 1,
    job: "Reindeer Stable Hand",
    bio: "Chaotic. Covered in hay. Will absolutely out-drink you at the Yule party. Not here for anything serious.",
    interests: ["Reindeer", "Hockey", "Karaoke", "Trouble"],
    photo: "/candidates/pepper.png",
    fallback: "/candidates/pepper.svg",
    verified: false,
    opener: "bet you can't name three gold cats",
  },
  {
    id: "holly",
    name: "Holly",
    age: 24,
    distanceMiles: 8,
    job: "Logistics Coordinator, Sleigh Routing",
    bio: "Type A. I color-code everything. If your room is messy I will simply not be able to date you, I'm sorry, it's a medical thing.",
    interests: ["Spreadsheets", "Running", "Labels", "Podcasts"],
    photo: "/candidates/holly.png",
    fallback: "/candidates/holly.svg",
    verified: true,
    opener: "describe your room to me. be honest.",
  },
  {
    id: "garland",
    name: "Garland",
    age: 22,
    distanceMiles: 3,
    job: "Ice Sculptor",
    bio: "Artist. Introvert. My love language is leaving you alone for nine hours while I work.",
    interests: ["Sculpting", "Jazz", "Soup", "Silence"],
    photo: "/candidates/garland.png",
    fallback: "/candidates/garland.svg",
    verified: false,
    opener: "do you ever go outside",
  },
  {
    id: "clementine",
    name: "Clementine",
    age: 25,
    distanceMiles: 12,
    job: "Nutcracker Restoration",
    bio: "Recently out of a long thing with a Nutcracker. He was very stiff. Looking for the opposite of that.",
    interests: ["Antiques", "Wine", "Ballet", "Therapy"],
    photo: "/candidates/clementine.png",
    fallback: "/candidates/clementine.svg",
    verified: true,
    opener: "millions, huh. of what currency",
  },
  {
    id: "winnie",
    name: "Winnie",
    age: 19,
    distanceMiles: 1,
    job: "Student — Elf Polytechnic",
    bio: "Gamer girl but like unfortunately actually good. 2.4 K/D. Don't embarrass yourself.",
    interests: ["Warzone", "Ramen", "All-nighters", "Winning"],
    photo: "/candidates/winnie.png",
    fallback: "/candidates/winnie.svg",
    verified: false,
    opener: "1v1 me. loser cleans the room.",
  },
  {
    id: "bells",
    name: "Bells",
    age: 26,
    distanceMiles: 15,
    job: "Choir Director",
    bio: "Loud, warm, and extremely not interested in being anyone's maid. Bring a personality.",
    interests: ["Singing", "Hosting", "Travel", "Red Wine"],
    photo: "/candidates/bells.png",
    fallback: "/candidates/bells.svg",
    verified: true,
    opener: "what are your hobbies besides money",
  },
  {
    id: "juniper",
    name: "Juniper",
    age: 23,
    distanceMiles: 6,
    job: "Frost Pattern Designer, Windows Div.",
    bio: "Quiet mornings, big sweaters, early bedtimes. I need someone who has their life slightly together.",
    interests: ["Knitting", "Tea", "Hiking", "Books"],
    photo: "/candidates/juniper.png",
    fallback: "/candidates/juniper.svg",
    verified: true,
    opener: "slightly together. that's the bar. are we there?",
  },
  {
    id: "marzi",
    name: "Marzi",
    age: 27,
    distanceMiles: 22,
    job: "Gold Appraiser, Pole Trust & Savings",
    bio: "I will know exactly how much your stuff is worth within four seconds of meeting you. Consider that a warning.",
    interests: ["Appraisal", "Opera", "Cold Plunges", "Receipts"],
    photo: "/candidates/marzi.png",
    fallback: "/candidates/marzi.svg",
    verified: true,
    opener: "send me a photo of one of these cats.",
  },
];

export const candidateById = (id: string) => candidates.find((c) => c.id === id);
