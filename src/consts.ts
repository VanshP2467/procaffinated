import type { Giscus, Metadata, Site, Socials } from "@types";

export const SITE: Site = {
  TITLE: "procaffinated",
  DESCRIPTION:
    "Coffee, code, and whatever else I'm putting off. Notes on my hobbies, my degree, and the things I build.",
  EMAIL: "vansh.p8329@gmail.com",
  NUM_POSTS_ON_HOMEPAGE: 5,
  NUM_PROJECTS_ON_HOMEPAGE: 3,
};

export const HOME: Metadata = {
  TITLE: "Home",
  DESCRIPTION:
    "Coffee, code, and whatever else I'm putting off. Notes on my hobbies, my degree, and the things I build.",
};

export const BLOG: Metadata = {
  TITLE: "Blog",
  DESCRIPTION: "Coffee, hobbies, uni, and the occasional technical detour.",
};

export const PROJECTS: Metadata = {
  TITLE: "Projects",
  DESCRIPTION: "Things I've built. The code lives on GitHub.",
};

export const ABOUT: Metadata = {
  TITLE: "About",
  DESCRIPTION:
    "Who I am, what I study, and why this site is called procaffinated.",
};

export const SOCIALS: Socials = [
  {
    NAME: "GitHub",
    HREF: "https://github.com/VanshP2467",
  },
  {
    NAME: "LinkedIn",
    HREF: "https://www.linkedin.com/in/vansh-panchalwar/",
  },
];

// Comments stay disabled until REPO, REPO_ID and CATEGORY_ID are filled in with
// the values generated at https://giscus.app. Getting them requires the repo to
// be public, Discussions enabled in its settings, and the Giscus app installed.
export const GISCUS: Giscus = {
  REPO: "VanshP2467/procaffinated",
  REPO_ID: "R_kgDOT1hm9w",
  CATEGORY: "Announcements",
  CATEGORY_ID: "DIC_kwDOT1hm984DDKUK",
};
