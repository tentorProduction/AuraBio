export type FaqItem = {
  q: string;
  a: string;
  needs?: "uploads";
};

export const HOME_FAQS: FaqItem[] = [
  {
    q: "What is AuraBio?",
    a: "AuraBio is a free link in bio page. You get one address, such as aurabio.app/yourname, that holds your links, music, live widgets and your own design.",
  },
  {
    q: "Does AuraBio cost anything?",
    a: "No. Your name, page, links and three widgets are free. Premium is an optional one-time upgrade.",
  },
  {
    q: "What do I get with Premium?",
    a: "10 widgets, 5 backgrounds, every effect, your own browser tab title, no AuraBio link on your page, and a Premium badge.",
  },
  {
    q: "Do I have to update widgets by hand?",
    a: "No. Link an account once and the widget refreshes itself.",
  },
  {
    q: "Can my page play music?",
    a: "Yes. Upload an MP3 or M4A file, and add synced lyrics if you want them shown.",
    needs: "uploads",
  },
  {
    q: "Can I see who visits?",
    a: "Your dashboard counts views and likes, and the leaderboard lists the most viewed pages. You see numbers, not names.",
  },
  {
    q: "Where can I use my AuraBio link?",
    a: "Anywhere that takes a web address: Instagram, TikTok, X, YouTube, Discord, an email signature or a CV.",
  },
];
