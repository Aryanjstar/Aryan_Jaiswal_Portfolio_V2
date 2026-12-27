// The photo and clip gallery on /studio (Aryan, 27 Dec 2026). Every shot is his, from his phone. `time` is the time saved
// in the original file (IST), and the order on the page is by that time. Files are public/studio/day/<id>-{480,960,full}.webp for
// photos, <id>.mp4 and <id>.webp for clips. Location data is stripped: never publish the originals.

export type Shot = {
  id: string;
  time: string;
  place: string;
  alt: string;
  /** Pixels of the largest file. */
  w: number;
  h: number;
  clip?: true;
};

export const dayCopy = {
  title: "One day, shot across India",
  intro: "Real places, shot by me on my phone on different trips, and placed by the hour I took them. Nothing here is AI.",
};

export const shots: Shot[] = [
  { id: "kanyakumari-sunrise-boat", time: "6:01 am", place: "Kanyakumari", alt: "A fishing boat in silhouette on a dark sea as the sun comes up under an orange sky at Kanyakumari.", w: 1350, h: 2400 },
  { id: "rameshwaram-temple-gopuram", time: "6:12 am", place: "Rameshwaram", alt: "First light on the carved gopuram of the temple in Rameshwaram, seen from below against a pale blue sky.", w: 1400, h: 1867 },
  { id: "jetty-lake-dawn-karnataka", time: "6:13 am", place: "Near Chikkaballapur", alt: "A narrow jetty running into a still lake between dark hills before sunrise, near Chikkaballapur in Karnataka.", w: 2000, h: 1125 },
  { id: "birds-over-hills-dawn", time: "6:25 am", place: "Near Chikkaballapur", alt: "Birds crossing an orange dawn sky above misty hills and a lake.", w: 1280, h: 720, clip: true },
  { id: "vivekananda-rock-memorial", time: "8:52 am", place: "Vivekananda Rock, Kanyakumari", alt: "The red domes and orange flag of the Vivekananda Rock Memorial under a cloudy blue sky.", w: 1350, h: 2400 },
  { id: "waves-kanyakumari", time: "9:36 am", place: "Kanyakumari", alt: "White surf breaking over a dark rock, seen from straight above.", w: 720, h: 1280, clip: true },
  { id: "poovar-palms-backwater", time: "3:09 pm", place: "Poovar, Kerala", alt: "A line of leaning coconut palms along the backwater at Poovar in Kerala, under big white clouds.", w: 1400, h: 1867 },
  { id: "wave-breaking-poovar", time: "3:28 pm", place: "Poovar, Kerala", alt: "A wave rising and breaking into white foam off the beach at Poovar.", w: 1280, h: 720, clip: true },
  { id: "varanasi-boat-monsoon", time: "5:34 pm", place: "Varanasi", alt: "A wooden boat with a green canopy tied up in high monsoon water beside a temple spire in Varanasi.", w: 1400, h: 1867 },
  { id: "clouds-dharwad", time: "6:05 pm", place: "Dharwad", alt: "Clouds lit orange from below after sunset over Dharwad.", w: 720, h: 960, clip: true },
  { id: "ub-tower-bengaluru-dusk", time: "6:06 pm", place: "UB Tower, Bengaluru", alt: "UB Tower in Bengaluru against a violet evening sky, with a lit street lamp in front.", w: 1400, h: 1867 },
  { id: "tide-kovalam-sunset", time: "6:27 pm", place: "Kovalam, Kerala", alt: "The camera lifts from wet sand to waves and a low sun at Kovalam beach.", w: 720, h: 1280, clip: true },
  { id: "ganesha-hubballi", time: "7:14 pm", place: "Hubballi", alt: "A Ganesha idol with a gold crown and an orange dhoti during Ganesh Chaturthi in Hubballi.", w: 1400, h: 1867 },
  { id: "night-sky-stars", time: "7:17 pm", place: "Winter sky", alt: "A sky full of stars above a dark line of hills and trees.", w: 1400, h: 1867 },
  { id: "adiyogi-chikkaballapur-lights", time: "7:26 pm", place: "Adiyogi, Chikkaballapur", alt: "The Adiyogi statue at Chikkaballapur lit in blue and violet during the evening light show.", w: 1400, h: 1867 },
  { id: "festival-gate-bengaluru", time: "8:22 pm", place: "Bengaluru", alt: "A festival gate lit in gold and red under strings of lights and violet trees in Bengaluru.", w: 1400, h: 1867 },
  { id: "iskcon-temple-bengaluru-night", time: "9:15 pm", place: "ISKCON temple, Bengaluru", alt: "The ISKCON temple in Bengaluru at night, reflected in the water of its pool.", w: 1400, h: 1867 },
];

export const shotFile = (s: Shot) => `/studio/day/${s.id}${s.clip ? ".mp4" : "-full.webp"}`;
