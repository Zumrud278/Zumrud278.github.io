/**
 * ─────────────────────────────────────────────────────────────
 *  YOUR RESUME — edit this file to change what the game shows.
 * ─────────────────────────────────────────────────────────────
 *
 * Each section belongs to one floating island (in order).
 *
 * An item can have:
 *   title        – bold first line
 *   text         – description; wrap words in **double stars** for bold
 *   link         – { url, label } a button that opens the link in a new tab
 *                  (e.g. a project video)
 *   image        – { src, alt } a picture shown in the item (click to open it
 *                  full size), e.g. a certificate in assets/objects/
 *   placeholder  – shown as a dashed "to add" note instead of real content.
 *                  Replace a placeholder item with real { title, text } when ready.
 *
 * Education (a section with `degree` / `progress`): the card shows the degree
 *   (emblem and degree name) and a progress track; each step's
 *   state is 'done' (gold check), 'current' (glowing star + the girl) or 'locked'.
 *
 * Skills (a section with `tiers`): each item is { title, level, icon } —
 *   level 1–5 picks the tier, icon is one of python / html / javascript / cpp.
 *   The Skills card then shows a proficiency chart instead of a list.
 *
 * Section fields:
 *   level        – number shown as "Level N"
 *   title        – panel heading and HUD name
 *   islandLabel  – short label on the island sign
 *   icon         – image key (see assets/objects/)
 */
export const RESUME = {
  name: 'Zumrud',
 

  sections: [
    {
      id: 'education',
      level: 1,
      title: 'Education',
      islandLabel: 'EDUCATION',
      icon: 'education',
      degree: {
        school: 'ADA University',
        emblem: 'assets/objects/ada-logo-white.svg',
        title: 'Bachelor of Science in Information Technologies',
      },
      progress: [
        { label: 'EAPP', state: 'done' },
        { label: 'Year 1', state: 'current' },
        { label: 'Year 2', state: 'locked' },
        { label: 'Year 3', state: 'locked' },
        { label: 'Year 4', state: 'locked' },
      ],
      items: [],
    },
    {
      id: 'skills',
      level: 2,
      title: 'Technical Skills',
      islandLabel: 'SKILLS',
      icon: 'skills',
      tiers: ['BEGINNER', 'ELEMENTARY', 'INTERMEDIATE', 'ADVANCED', 'EXPERT'],
      items: [
        { title: 'Python', level: 2, icon: 'python' },
        { title: 'HTML', level: 2, icon: 'html' },
        { title: 'JavaScript', level: 1, icon: 'javascript' },
        { title: 'C++', level: 1, icon: 'cpp' },
      ],
    },
    {
      id: 'projects',
      level: 3,
      title: 'Projects',
      islandLabel: 'PROJECTS',
      icon: 'projects',
      // one node on the path per project (in this order), each opening its own card
      splitNodes: true,
      nodeLabels: ['PROJECT 1', 'PROJECT 2', 'PROJECT 3'],
      items: [
        {
          title: 'Project One: Logic Gates',
          text: 'My teammates and I built AND, OR and NOT logic gates on a breadboard. We wired each gate by hand and tested how it works.',
          link: { url: 'https://www.youtube.com/watch?v=x8UsmFHUHb0', label: '▶ Watch the video' },
          // Its node card shows this layout: team + text, the gates in a row, the video button
          showcase: {
            team: '4-Person Team Project',
            gates: [
              { gate: 'and', name: 'AND Gate', status: 'Built & Tested' },
              { gate: 'or', name: 'OR Gate', status: 'Built & Tested' },
              { gate: 'not', name: 'NOT Gate', status: 'Built & Tested' },
            ],
          },
        },
        {
          title: 'Project Two: Hour of Code',
          text: 'My teammates and I went to Dashca Village Secondary School, which is located in Gabala, to present the Hour of Code event. It was a very fun and interesting experience because we had the opportunity to teach children about coding.',
          link: { url: 'https://www.youtube.com/watch?v=5RlGd-yD3Mc', label: '▶ Watch the video' },
          // Its node card: school picture (map pin) + video button, and the event stats
          showcase: {
            kind: 'event',
            pin: 'Gabala, Azerbaijan',
            statsTitle: 'Event Stats',
            stats: [
              { icon: 'team', text: '4-Person Team' },
              { icon: 'pin', text: 'Dashca Village Secondary School' },
              { icon: 'code', text: 'Hour of Code Event' },
              { icon: ['heart', 'smile', 'star'], text: 'Teach Children Algorithms' },
            ],
            subtitle: 'Interactive Teaching Experience',
          },
        },
        {
          title: 'Project Three: Robotics Project',
          text: "Together with my teammates, I wrote code that enabled the LEGO MINDSTORMS EV3 robot to follow a black line and tested it on both simple and complex tracks.",
          link: { url: 'https://youtu.be/kHuikYJ1Z28?si=kSCxcEOKVB-Pi30Y', label: '▶ Watch the video' },
          // Its node card: robot on its track + team badge, three status cards, video button in the footer
          showcase: {
            kind: 'robot',
            team: 'Team Project',
            checks: [
              { icon: 'code2', name: 'EV3 Code', status: 'Line-Following Logic' },
              { icon: 'oval', name: 'Simple Track', status: 'Tested & Passed' },
              { icon: 'scurve', name: 'Complex Track', status: 'Tested & Passed' },
            ],
          },
        },
      ],
    },
    {
      id: 'achievements',
      level: 4,
      title: 'Achievement',
      islandLabel: 'ACHIEVEMENT',
      icon: 'trophy',
      items: [
        {
          title: 'YONCA – AI-Based Daily Farm Planner',
          text: '**My teammate and I built an AI-based daily farm planner for farmers, created for the Yonca app.**',
          image: { src: 'assets/objects/yonca-certificate.jpg', alt: 'YONCA certificate' },
          // Node card: the certificate photo on the left, three badge labels on the right
          // (the full resume still shows the text and the real certificate)
          showcase: {
            kind: 'award',
            badges: [
              { label: '2-Person Team' },
              { label: 'AI Farm Planner' },
              { label: 'Data-Free Prototype' },
            ],
          },
        },
      ],
    },
  ],

  // Contact panel on the rainbow island. A value set to null is simply not
  // shown (e.g. set resumePdf to 'assets/resume.pdf' to add a download button).
  contact: {
    email: 'zismayilova167@gmail.com',
    github: 'https://github.com/Zumrud278',
    linkedin: 'https://www.linkedin.com/in/zumrud-ismayilova-427bb9382',
    website: 'https://zumrud278.github.io/',   // "Explore my website" on the Journey complete card
  },

  // Shown when she lands on the rainbow island
  endingQuote: ["This is not the end of my journey.", "It is just the beginning."],
};

// Quick lookup: RESUME_SECTIONS.education, RESUME_SECTIONS.skills, …
export const RESUME_SECTIONS = Object.fromEntries(RESUME.sections.map((s) => [s.id, s]));
