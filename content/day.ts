// Aryan's photos and clips (27 Dec 2026). Every shot is his, from his phone. `time` is the time saved in the original file (IST);
// a shot whose original is gone has no time, and none is made up. Files in public/studio/day:
//   photos: <id>-{480,960,1440}.webp for the page, <id>-full.webp when opened
//   clips:  <id>.mp4 for the page, <id>-full.mp4 when opened, <id>.webp as the still
// Location data is stripped from all of them: never publish the originals.

export type Shot = {
  id: string;
  time?: string;
  place: string;
  alt: string;
  /** Pixels of the largest file. */
  w: number;
  h: number;
  clip?: true;
};
export type ShotGroup = { title?: string; shots: Shot[] };

/** /studio/photos, grouped by light. The order also fills the desktop rows, so check them when a shot is added. */
export const album: Required<ShotGroup>[] = [
  {
    title: "Dawn",
    shots: [
      { id: "kanyakumari-sunrise-boat", time: "6:01 am", place: "Kanyakumari", alt: "A fishing boat in silhouette on a dark sea as the sun comes up under an orange sky at Kanyakumari.", w: 2066, h: 3672 },
      { id: "golden-sea-kanyakumari", time: "6:09 am", place: "Kanyakumari", alt: "A gold path of light on moving water as the sun rises at Kanyakumari.", w: 1080, h: 1920, clip: true },
      { id: "birds-over-hills-dawn", time: "6:25 am", place: "Near Chikkaballapur", alt: "Birds crossing an orange dawn sky above misty hills and a lake.", w: 1920, h: 1080, clip: true },
      { id: "jetty-lake-dawn-karnataka", time: "6:13 am", place: "Near Chikkaballapur", alt: "A narrow jetty running into a still lake between dark hills before sunrise, near Chikkaballapur in Karnataka.", w: 2880, h: 1620 },
      { id: "rameshwaram-temple-gopuram", time: "6:12 am", place: "Rameshwaram", alt: "First light on the carved gopuram of the temple in Rameshwaram, seen from below against a pale blue sky.", w: 2160, h: 2880 },
      { id: "sunrise-wide-kanyakumari", place: "Kanyakumari", alt: "The sun low over a rough sea under heavy orange clouds.", w: 1200, h: 674, clip: true },
      { id: "kanyakumari-pink-dawn", time: "6:00 am", place: "Kanyakumari", alt: "Pink light along the horizon and dark clouds over the sea at Kanyakumari, just before sunrise.", w: 2160, h: 2880 },
      { id: "misty-lake-from-car-dawn", place: "Misty lake, dawn", alt: "From inside a dark car to a lake under mist and an orange dawn sky.", w: 1280, h: 720, clip: true },
      { id: "kanyakumari-sun-on-water", time: "6:18 am", place: "Kanyakumari", alt: "The sun just above the sea at Kanyakumari, with its reflection running to the shore.", w: 2160, h: 2880 },
    ],
  },
  {
    title: "Daylight",
    shots: [
      { id: "flag-over-clouds-nandi-hills", time: "7:53 am", place: "Nandi Hills", alt: "A red and yellow flag blows across the view from Nandi Hills, above a sea of cloud.", w: 1440, h: 1080, clip: true },
      { id: "pamban-bridge-rameshwaram", time: "8:31 am", place: "Pamban Bridge, Rameshwaram", alt: "The new Pamban Bridge with its white lift towers, curving across blue water beside the old rail bridge.", w: 1920, h: 1080, clip: true },
      { id: "vivekananda-rock-memorial", time: "8:52 am", place: "Vivekananda Rock, Kanyakumari", alt: "The red domes and orange flag of the Vivekananda Rock Memorial under a cloudy blue sky.", w: 2066, h: 3672 },
      { id: "waves-kanyakumari", time: "9:36 am", place: "Kanyakumari", alt: "White surf breaking over a dark rock, seen from straight above.", w: 1080, h: 1920, clip: true },
      { id: "red-flag-sea-waves", place: "Kanyakumari", alt: "An orange flag in the wind on the rocks, with waves behind it.", w: 720, h: 1280, clip: true },
      { id: "padmanabhaswamy-temple-gopuram", time: "11:32 am", place: "Padmanabhaswamy Temple, Thiruvananthapuram", alt: "The wide golden gopuram of the Padmanabhaswamy Temple in Thiruvananthapuram, with people walking up to it.", w: 2160, h: 2880 },
      { id: "quarry-lake-chikkaballapur", time: "1:15 pm", place: "Near Chikkaballapur", alt: "A dark still lake in an old white rock quarry under a deep blue sky.", w: 1440, h: 1080, clip: true },
      { id: "folded-hands-statue-tirupati", time: "2:54 pm", place: "Tirupati", alt: "A tall stone statue with folded hands in front of palms and a bright cloudy sky in Tirupati.", w: 1080, h: 1440, clip: true },
      { id: "srikalahasti-gopuram", place: "Srikalahasti", alt: "The carved gopuram at Srikalahasti in warm light, behind green leaves.", w: 720, h: 1280, clip: true },
      { id: "poovar-palms-backwater", time: "3:09 pm", place: "Poovar, Kerala", alt: "A line of leaning coconut palms along the backwater at Poovar in Kerala, under big white clouds.", w: 2160, h: 2880 },
      { id: "floating-cottages-poovar", time: "3:15 pm", place: "Poovar, Kerala", alt: "Red-roofed floating cottages on the backwater at Poovar, with palms behind them.", w: 1356, h: 2412 },
      { id: "wave-breaking-poovar", time: "3:28 pm", place: "Poovar, Kerala", alt: "A wave rising and breaking into white foam off the beach at Poovar.", w: 1920, h: 1080, clip: true },
      { id: "shiva-statue-aazhimala-clip", time: "5:12 pm", place: "Aazhimala Shiva Temple, Kerala", alt: "The camera rises along the giant Shiva statue at Aazhimala in Kerala.", w: 1080, h: 1920, clip: true },
      { id: "shiva-statue-aazhimala", time: "5:15 pm", place: "Aazhimala Shiva Temple, Kerala", alt: "The giant seated Shiva statue at Aazhimala in Kerala, trident in hand, against blue sky and white cloud.", w: 2160, h: 2880 },
      { id: "tree-light-cubbon-park-bengaluru", time: "5:19 pm", place: "Cubbon Park, Bengaluru", alt: "Late sun turning the stems of a feathery green tree orange in Cubbon Park, Bengaluru.", w: 2160, h: 2880 },
      { id: "mall-floor-hubballi", time: "5:31 pm", place: "Hubballi", alt: "Small figures crossing a huge star-patterned floor under a glass roof in Hubballi.", w: 1080, h: 1920, clip: true },
      { id: "double-rainbow-city", place: "After the rain", alt: "A double rainbow coming down on the rooftops of a city under a grey sky.", w: 1206, h: 2144 },
      { id: "pink-tree-road-december", place: "Pink blossom, December", alt: "A tree full of pink flowers over a shaded road, with a white van passing under it.", w: 720, h: 1280 },
      { id: "gulmohar-tree-june", place: "Gulmohar, June", alt: "Looking up through the dark branches and red flowers of a gulmohar tree.", w: 1206, h: 2144 },
      { id: "indian-flag-independence-day", place: "15 August", alt: "The Indian flag moving in the wind in front of green trees.", w: 720, h: 1280, clip: true },
      { id: "clouds-from-plane-window", place: "From a plane window", alt: "White clouds passing below a deep blue sky, seen from a plane.", w: 720, h: 1000, clip: true },
    ],
  },
  {
    title: "Evening",
    shots: [
      { id: "temple-birds-evening", time: "5:56 pm", place: "Bengaluru", alt: "Birds circle over a temple wall as its lamps come on in the evening in Bengaluru.", w: 1080, h: 1920, clip: true },
      { id: "ub-city-christmas-bow", time: "5:58 pm", place: "UB City, Bengaluru", alt: "A giant red bow and lit stars around the glass entrance of UB City in Bengaluru at Christmas.", w: 2160, h: 2880 },
      { id: "ub-city-red-stairs", time: "5:59 pm", place: "UB City, Bengaluru", alt: "A red carpet with small lights running up the marble stairs inside UB City, Bengaluru.", w: 2160, h: 2880 },
      { id: "pink-sky-dharwad", time: "6:04 pm", place: "Dharwad", alt: "A whole sky of small clouds turned pink after sunset over Dharwad.", w: 2160, h: 2880 },
      { id: "clouds-dharwad", time: "6:05 pm", place: "Dharwad", alt: "Clouds lit orange from below after sunset over Dharwad.", w: 1080, h: 1440, clip: true },
      { id: "ub-tower-bengaluru-dusk", time: "6:06 pm", place: "UB Tower, UB City, Bengaluru", alt: "UB Tower in Bengaluru against a violet evening sky, with a lit street lamp in front.", w: 2160, h: 2880 },
      { id: "kovalam-golden-sunset", time: "6:22 pm", place: "Kovalam, Kerala", alt: "The sun sinking into gold haze over dark waves at Kovalam beach in Kerala.", w: 2066, h: 3672 },
      { id: "tide-kovalam-sunset", time: "6:27 pm", place: "Kovalam, Kerala", alt: "The camera lifts from wet sand to waves and a low sun at Kovalam beach.", w: 1080, h: 1920, clip: true },
      { id: "christmas-tree-night-bengaluru", time: "6:18 pm", place: "UB City, Bengaluru", alt: "A tall Christmas tree covered in lit stars below dark towers in Bengaluru.", w: 2160, h: 2880 },
      { id: "palms-sunset-bengaluru", time: "6:30 pm", place: "Bengaluru", alt: "Black outlines of palms against a dusty orange evening sky in Bengaluru.", w: 2160, h: 2880 },
      { id: "orange-monsoon-sky", place: "Monsoon evening", alt: "An orange cloud lit by the last sun over a wall covered in creepers.", w: 1284, h: 2282 },
      { id: "evening-waves-kovalam", time: "6:32 pm", place: "Kovalam, Kerala", alt: "Waves rolling in under small dark clouds and a pale yellow evening sky at Kovalam.", w: 1080, h: 1920, clip: true },
      { id: "tree-reflection-dusk", place: "Dusk by the water", alt: "A bare tree and a pink sky reflected in still dark water.", w: 640, h: 1220 },
    ],
  },
  {
    title: "Temples and festivals at night",
    shots: [
      { id: "ganesha-hubballi", time: "7:14 pm", place: "Hubballi", alt: "A Ganesha idol with a gold crown and an orange dhoti during Ganesh Chaturthi in Hubballi.", w: 2160, h: 2880 },
      { id: "adiyogi-light-show", time: "7:21 pm", place: "Adiyogi, Chikkaballapur", alt: "The Adiyogi statue outlined in orange and blue light under a black hill, with phones glowing in the crowd.", w: 2880, h: 1620 },
      { id: "adiyogi-chikkaballapur-lights", time: "7:26 pm", place: "Adiyogi, Chikkaballapur", alt: "The Adiyogi statue at Chikkaballapur lit in blue and violet during the evening light show.", w: 2160, h: 2880 },
      { id: "festival-lights-bengaluru", time: "7:48 pm", place: "Bengaluru", alt: "A roof of yellow fairy lights over a festival crowd in Bengaluru, with balloons at the edges.", w: 2160, h: 2880 },
      { id: "festival-gate-bengaluru", time: "8:22 pm", place: "Bengaluru", alt: "A festival gate lit in gold and red under strings of lights and violet trees in Bengaluru.", w: 2160, h: 2880 },
      { id: "iskcon-gopuram-bengaluru-night", time: "8:50 pm", place: "ISKCON temple, Bengaluru", alt: "The white carved gopurams of the ISKCON temple in Bengaluru at night, seen from above.", w: 2160, h: 2880 },
      { id: "iskcon-temple-bengaluru-night", time: "9:15 pm", place: "ISKCON temple, Bengaluru", alt: "The ISKCON temple in Bengaluru at night, reflected in the water of its pool.", w: 2160, h: 2880 },
      { id: "radha-krishna-temple-bengaluru-night", time: "8:04 pm", place: "ISKCON temple, Bengaluru", alt: "The lit white gopuram of the Sri Radha Krishna Temple in Bengaluru at night, with people climbing the steps.", w: 2160, h: 2880 },
      { id: "temple-lamps-aarti", place: "Evening aarti", alt: "A deity in flowers and gold, ringed by rows of small oil lamps, during the evening aarti.", w: 720, h: 1280 },
      { id: "diya-in-hand", place: "A diya in the temple yard", alt: "A hand holding a small lit clay lamp in a temple courtyard at night.", w: 1080, h: 1920, clip: true },
      { id: "lantern-corridor", place: "Lantern corridor", alt: "A long corridor of hanging paper lanterns reflected in a polished floor.", w: 720, h: 1280, clip: true },
      { id: "ganesha-gold-crown", place: "Ganesh Chaturthi", alt: "A Ganesha idol in marigold garlands under a round gold canopy.", w: 1284, h: 2222 },
    ],
  },
  {
    title: "The city after dark",
    shots: [
      { id: "evening-table-lamps", place: "A table for the evening", alt: "Snacks and flowers on a long white table, lit only by small table lamps.", w: 1278, h: 720 },
      { id: "night-sky-stars", time: "7:17 pm", place: "Winter sky", alt: "A sky full of stars above a dark line of hills and trees.", w: 2160, h: 2880 },
      { id: "cafe-christmas-dual-room-bengaluru", time: "7:18 pm", place: "Bengaluru", alt: "A café front in Bengaluru covered in Christmas garlands, red bows and teddy bears.", w: 2880, h: 2160 },
      { id: "glass-dome-bengaluru", time: "7:24 pm", place: "Bengaluru", alt: "The camera moves under a dark glass dome with white lit triangles in a Bengaluru mall.", w: 1080, h: 1920, clip: true },
      { id: "cafe-front-roxie-bengaluru", time: "7:47 pm", place: "Bengaluru", alt: "A white building with balconies, arches and pink bougainvillea, lit up at night in Bengaluru.", w: 2880, h: 2160 },
      { id: "city-night-flowers-bengaluru", time: "8:37 pm", place: "Bengaluru", alt: "Pink flowers on a terrace with the lights of Bengaluru spread out behind them.", w: 1920, h: 1080, clip: true },
      { id: "blue-building-bengaluru-night", time: "11:00 pm", place: "Bengaluru", alt: "A curved building glowing blue-green against a black sky in Bengaluru.", w: 2160, h: 2880 },
      { id: "red-lanterns-christmas-bengaluru", time: "11:19 pm", place: "Bengaluru", alt: "Strings of red lanterns and blue snowflakes around a Christmas tree in Bengaluru.", w: 2160, h: 2880 },
      { id: "mirror-ball-garden-bengaluru", time: "8:43 pm", place: "Bengaluru", alt: "A mirror ball throwing white, violet and green light over hanging plants in Bengaluru.", w: 1920, h: 1080, clip: true },
      { id: "nusa-brewvilla-bengaluru-night", time: "7:41 pm", place: "Bengaluru", alt: "A white villa with arched windows and round yellow signs, lit up at night in Bengaluru.", w: 2160, h: 2880 },
      { id: "band-live-stage", place: "Live on stage", alt: "A band playing under white and blue stage lights and smoke.", w: 1280, h: 618, clip: true },
      { id: "neon-bowling-alley", place: "Bowling night", alt: "Neon drawings in blue, red and orange on a black wall at a bowling alley.", w: 720, h: 1280, clip: true },
      { id: "gramophone-forum-bengaluru", place: "Forum mall, Bengaluru", alt: "A giant pink gramophone horn on a striped neon stage inside a mall.", w: 720, h: 1280, clip: true },
      { id: "concert-iiit-dharwad", place: "Concert at IIIT Dharwad", alt: "A band on a dark outdoor stage with violet lights, under a lit IIIT Dharwad sign.", w: 1280, h: 720 },
      { id: "church-street-lights-bengaluru", place: "Church Street, Bengaluru", alt: "Strings of small lights over evening traffic near Church Street in Bengaluru.", w: 720, h: 1040, clip: true },
      { id: "garden-statue-night", place: "A garden at night", alt: "A lit statue among plants beside a dark pond at night.", w: 720, h: 1280, clip: true },
    ],
  },
];
export const allShots: Shot[] = /* @__PURE__ */ album.flatMap((g) => g.shots);

const DAY = [
  "kanyakumari-sunrise-boat",
  "rameshwaram-temple-gopuram",
  "jetty-lake-dawn-karnataka",
  "birds-over-hills-dawn",
  "vivekananda-rock-memorial",
  "waves-kanyakumari",
  "quarry-lake-chikkaballapur",
  "poovar-palms-backwater",
  "shiva-statue-aazhimala",
  "temple-birds-evening",
  "clouds-dharwad",
  "ub-tower-bengaluru-dusk",
  "christmas-tree-night-bengaluru",
  "tide-kovalam-sunset",
  "ganesha-hubballi",
  "night-sky-stars",
  "adiyogi-chikkaballapur-lights",
  "festival-gate-bengaluru",
  "city-night-flowers-bengaluru",
  "iskcon-temple-bengaluru-night",
];
/** The short set on /studio, in the order of the hour they were taken. */
export const dayShots: Shot[] = /* @__PURE__ */ DAY.map((id) => allShots.find((s) => s.id === id)!);

export const dayCopy = {
  title: "One day, shot across India",
  intro: "Real places, shot by me on my phone on different trips, and placed by the hour I took them. Nothing here is AI.",
};
export const albumCopy = {
  heading: "Photos and clips",
  title: "Photos and clips from across India by Aryan Jaiswal",
  description: "Photos and short clips by Aryan Jaiswal: sunrise at Kanyakumari, temples in Kerala and Tamil Nadu, waves at Kovalam, and Bengaluru after dark.",
  intro: "Places I have been to, shot on my phone and grouped by the light. Nothing here is AI.",
  /** The licence that every photo's structured data points to (/studio/photos#licence). */
  licence: "All photos and clips © Aryan Jaiswal. Please ask me before you use one.",
};

/** The best file there is, for the full view. */
export const shotFile = (s: Shot) => `/studio/day/${s.id}-full.${s.clip ? "mp4" : "webp"}`;
export const shotLine = (s: Shot) => (s.time ? `${s.time}, ${s.place}` : s.place);
