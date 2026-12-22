export type FaqItem = {
  q: string;
  a: string;
};

export const HOME_FAQS: FaqItem[] = [
  {
    q: "Does AuraBio cost anything?",
    a: "No. Your name, page, widgets and effects are free to use. Premium is an optional one-time upgrade.",
  },
  {
    q: "What do I get with Premium?",
    a: "Higher limits for backgrounds, tracks and widgets, all effects, aliases, custom browser tab settings and a Premium badge.",
  },
  {
    q: "Do I have to update widgets by hand?",
    a: "No. Link an account once and the widget refreshes itself.",
  },
  {
    q: "Can my page play music?",
    a: "Yes. Upload an MP3 or M4A file, and add synced lyrics if you want them shown.",
  },
  {
    q: "Can I see who visits?",
    a: "Your dashboard counts views and likes, and the leaderboard lists the most viewed pages.",
  },
];
