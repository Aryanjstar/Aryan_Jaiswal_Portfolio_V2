// /studio copy (Aryan, 27 Dec 2026). Rules: no client names, no savings or ratings, and the samples are called what
// they are: Aryan's own projects. Automation and AI assistants are left out until he can take that work.

export type Service = {
  id: string;
  name: string;
  problem: string;
  gets: string[];
  /** Without a price, the page says what the price depends on. */
  price?: { inr: number; usd: number; unit: string };
  priceNote?: string;
};

export const studioCopy = {
  title: "Studio: AI films, photography and websites by Aryan Jaiswal",
  description:
    "Films, AI stories and AI videos, photography, videography and fast websites, made by Aryan Jaiswal in India. Real samples, starting prices and how a project runs.",
  heading: "I make what you do easy to understand.",
  intro: "Films, AI stories, photography, videography and websites, made by one person. Paid projects start in January 2027.",
  mailSubject: "Project idea",
  stageCaption: "The cable that carried a whole country's internet, opened layer by layer. From my film The Tonga Cable.",
  ask: { title: "Tell me what people don't get.", body: "A few lines are enough: what you do, who it's for, and when you need it. I reply within 2 working days." },
  other: "Need something else built? Ask anyway. If I'm the wrong person, I'll say so.",
};

export const films: Service = {
  id: "films",
  name: "Films and AI stories",
  problem: "For a story you want told, or a product people don't get yet.",
  gets: [
    "Short documentaries, AI stories, AI videos and explainers",
    "A script you approve before I make anything",
    "3D animation, real footage, sound and captions, for phones or widescreen",
    "Your own voice, or an AI voice that is always labelled",
    "English or Hindi",
  ],
  price: { inr: 10000, usd: 150, unit: "for up to 60 seconds" },
};

export const websites: Service = {
  id: "websites",
  name: "Websites and web apps",
  problem: "For when your page is slow, hard to use on a phone, or never says what you do.",
  gets: [
    "A fast site that works on every screen, in light and dark",
    "Plain words that say what you do and how to reach you",
    "Set up so people can find you on Google",
    "Code, domain and accounts in your name",
  ],
  price: { inr: 18000, usd: 250, unit: "for a small site" },
};

export const camera: Service = {
  id: "camera",
  name: "Photography and videography",
  problem: "For people, events and places that need a real camera.",
  gets: ["Photos, edited and ready to post or print", "Video, filmed and cut for phones or widescreen", "One person for the shoot and the edit"],
  priceNote: "Price depends on the day and the place. Tell me both and I'll send a fixed price.",
};

export type Film = { id: string; title: string; length: string; language: string };

/** Files are /studio/<id>.mp4 and .webp. Aryan's order (27 Dec 2026): documentaries first, the simple style last. */
export const trailer: Film = { id: "tonga-trailer", title: "The Tonga Cable, trailer", length: "38 seconds", language: "English" };
export const documentaries: Film[] = [
  { id: "ram-setu", title: "What Ram Setu looks like under the water", length: "1 min 36 s", language: "Hindi" },
  { id: "ellora", title: "The temple that was cut out of one rock", length: "1 min 33 s", language: "Hindi" },
];
export const simple: Film[] = [
  { id: "lock", title: "How does a lock know your key?", length: "49 seconds", language: "English" },
  { id: "fridge", title: "Why is the back of your fridge warm?", length: "48 seconds", language: "English" },
];

export const steps = [
  { name: "Tell me", text: "Write a few lines, or ask for a free first call. No long brief needed." },
  { name: "Agree", text: "You get the scope, a fixed price, a date and the rounds of changes in writing." },
  { name: "Build", text: "You see something real early, and we change it together." },
  { name: "Hand over", text: "You get the final files, and short notes on how to use them." },
];

export const faqs = [
  { q: "Have you done this for paying clients?", a: "Not yet. The samples here are my own projects. My day job is building software that runs in production, and I bring the same care here." },
  { q: "How do I pay?", a: "Under $200, all of it before I start. Above that, half before and half when it's done." },
  { q: "How many changes can I ask for?", a: "We agree the number of rounds before I start, so neither of us is surprised later." },
  { q: "Who owns the work?", a: "You do, once it's paid for. I ask before showing it as a sample." },
  { q: "What if something breaks later?", a: "If it's a mistake of mine, I fix it. New work gets its own small price." },
  { q: "Do you work with people outside India?", a: "Yes. I work online, in English or Hindi, on two projects at a time at most." },
];
