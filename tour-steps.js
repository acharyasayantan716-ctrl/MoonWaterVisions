// The Judges' tour: each step names a part of the page, says what it does in one or two lines, and may run one harmless action.
// "act" is only ever a mood change or a search; the tour never sends a message, submits a form or needs a key.
export const STEPS = [
  { sel: ".tog", title: "Sound, motion and snow", text: "Three switches in the top bar. Sound plays short notes, Motion runs the moving scene, and Snow is the gentle holiday snowfall." },
  { sel: ".themes", title: "Pick a look", text: "Dark, Light, Dracula or Midnight. Your choice is remembered in this browser." },
  { sel: ".hero", title: "A page that reacts", text: "Move the pointer over the moon, or pick a mood. The scene, the colours and the sound follow, and the assistant can set the mood for you.", act: { mood: "psychedelic" } },
  { sel: "#search", title: "Every panel is movable", text: "Drag a panel's grip to move it, use the arrow to fold it, drag its edges to resize it. Reset layout in the top bar puts everything back." },
  { sel: "#about", title: "Four jobs for the assistant", text: "Answers from the site's own data, spotlights a release, sets the mood, and drafts a song brief. Each card has a Try button." },
  { sel: "#search", title: "Search without a key", text: "The whole site is searchable with no AI provider and no sign-in, so a visitor gets value in the first ten seconds.", act: { search: "grunge" } },
  { sel: "#agents", title: "Built for other agents", text: "Live checks of this site's public agent files. Another agent or website can find them and link to this one." },
  { sel: "#assistant", title: "Ask in plain words", text: "Connect Otari or OpenRouter in the AI model settings, or paste an NVIDIA NIM key. Your key is saved in your browser, and the assistant never submits anything." },
  { sel: "#releases", title: "Songs the assistant can point to", text: "Every release has a card and a Watch button. Ask for one and the assistant scrolls to it and lights it up." },
  { sel: "#custom", title: "A custom Bengali song brief", text: "The brief fills in as you type and copies in one click. Requests go through the Google Form, and the assistant cannot submit them." },
  { sel: "#cardstudio", title: "Make a share card", text: "Type a line, pick a mood, and save a picture for Reels, the feed or a Christmas message. Made in your browser." },
  { sel: "#vibe", title: "Find a song by mood", text: "Pick a mood and the scene changes. Add how you will watch and it picks the release in that shape.", act: { vibe: "gold" } }
];
