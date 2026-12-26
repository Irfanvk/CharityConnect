/**
 * "What's new" (page /WhatsNew): each release, newest first, in plain words.
 * who: "all" = everyone · "staff" = executives, admins, superadmins · "admin" = admins and
 * superadmins · "superadmin" = superadmins only. Add the newest release at the top.
 * The date is the day it went live (used to name a phone's build: "2.98 · 26 Dec").
 */
export const WHATS_NEW = [
  {
    release: "3.00",
    date: "2026-12-26",
    items: [
      { who: "all", text: "Share your member card: friends who open it (QR or link) can join. Members not on the app yet set up their login; new people apply for membership." },
      { who: "all", text: "New here? \"Apply for membership\" on the sign-in page. The committee approves each application." },
      { who: "admin", text: "Requests → Membership Applications: see who applied, from whose card, their note and photo. Approve (sets the fee and start month, gives the next Member ID) or reject with a reason. Admin area → Joining requests shows how many wait." },
    ],
  },
  {
    release: "2.99",
    date: "2026-12-26",
    items: [
      { who: "all", text: "iPhones get updates on time: the app shows \"Update now\" on iPhone too, and switches to the new version by itself when you open it." },
      { who: "all", text: "Profile → App version: see if you have the newest version, and update with one tap." },
      { who: "all", text: "This \"What's new\" page: what each update brought (open it from Profile)." },
      { who: "admin", text: "Admin area → App versions: who is on an old version, iPhone or Android, and when they last opened the app, with a ready message to send them." },
    ],
  },
  {
    release: "2.98",
    date: "2026-12-26",
    items: [
      { who: "admin", text: "Unfinished payments: cancel many at once. Tick boxes, \"Cancel all\" per member, quick select (already paid, open 30+ days) and one reason. Each member gets one message." },
      { who: "admin", text: "Every Sunday morning: a clean-up summary of unfinished payments." },
    ],
  },
  {
    release: "2.97",
    date: "2026-12-24",
    items: [
      { who: "admin", text: "Sign-in locations: where each member signs in from (city and country) next to where they live. Admin area → Members & access, or Members → ⋮." },
    ],
  },
  {
    release: "2.96",
    date: "2026-12-24",
    items: [
      { who: "all", text: "If your monthly fee was ever changed, Profile shows the fee history." },
      { who: "admin", text: "Fee history in Reports → member statement and in \"Change fee from a month\"." },
      { who: "admin", text: "All admins get a notification when a member's fee is changed." },
    ],
  },
  {
    release: "2.95",
    date: "2026-12-23",
    items: [
      { who: "all", text: "Date of birth is asked once for every member; it completes the card number on the member card." },
      { who: "all", text: "Need to change your date of birth? Profile → send it to the admins with a reason." },
      { who: "admin", text: "Correct a member's date of birth in Edit member (with a reason)." },
    ],
  },
  {
    release: "2.94",
    date: "2026-12-22",
    items: [
      { who: "all", text: "My member card: on the Dashboard and Profile. Save or share it as a picture on WhatsApp, Facebook or Instagram. Its QR can be scanned to check it." },
      { who: "staff", text: "Open any member's card from Members → ⋮ → Member card." },
    ],
  },
  {
    release: "2.93",
    date: "2026-12-21",
    items: [
      { who: "admin", text: "Change a member's fee from a chosen month: Members → ⋮ → \"Change fee from a month\", with a check before saving and full history." },
    ],
  },
  {
    release: "2.92",
    date: "2026-12-19",
    items: [
      { who: "all", text: "After paying in the UPI app, the app asks \"Did the payment go through?\" and helps you add the screenshot." },
    ],
  },
  {
    release: "2.91",
    date: "2026-12-18",
    items: [
      { who: "staff", text: "Approve window: the member's screenshot is shown beside the form, and the date and amount are filled in from it." },
    ],
  },
  {
    release: "2.90",
    date: "2026-12-17",
    items: [
      { who: "staff", text: "Approve window: the UTR is read from the member's screenshot, with a warning when the same UTR was used before." },
    ],
  },
  {
    release: "2.89",
    date: "2026-12-10",
    items: [
      { who: "all", text: "Joining by invite link: type your full mobile number." },
    ],
  },
  {
    release: "2.88",
    date: "2026-12-01",
    items: [
      { who: "all", text: "A yellow banner shows when saving is paused for maintenance." },
      { who: "superadmin", text: "Maintenance mode: pause all saving for a while (Superadmin panel)." },
    ],
  },
];

const ROLE_SEES = {
  member: ["all"],
  executive: ["all", "staff"],
  admin: ["all", "staff", "admin"],
  superadmin: ["all", "staff", "admin", "superadmin"],
};

/** Releases with only the items this role sees (releases with nothing for them left out). */
export function whatsNewFor(role) {
  const sees = ROLE_SEES[String(role || "member").toLowerCase()] || ROLE_SEES.member;
  return WHATS_NEW
    .map((r) => ({ ...r, items: r.items.filter((i) => sees.includes(i.who)) }))
    .filter((r) => r.items.length > 0);
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "20261226.0905-4f6ccfa" (UTC) -> Date, or null. */
export function buildDate(code) {
  const m = /^(\d{4})(\d{2})(\d{2})\.(\d{2})(\d{2})/.exec(String(code || ""));
  if (!m) return null;
  return new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]));
}

/** India date of a build, "2026-12-26". */
function istDay(date) {
  return new Date(date.getTime() + 330 * 60000).toISOString().slice(0, 10);
}

/** The release a build belongs to (the newest one live on its day), or null. */
export function releaseOf(code) {
  const d = buildDate(code);
  if (!d) return null;
  const day = istDay(d);
  return WHATS_NEW.find((r) => r.date <= day)?.release || null;
}

/** "2.99 · 26 Dec" (or "26 Dec 2026 build" when older than the list, "dev" locally). */
export function versionLabel(code) {
  const d = buildDate(code);
  if (!d) return code || "unknown";
  const day = istDay(d);
  const short = `${+day.slice(8, 10)} ${MONTHS[+day.slice(5, 7) - 1]}`;
  const release = releaseOf(code);
  return release ? `${release} · ${short}` : `${short} ${day.slice(0, 4)} build`;
}

/** Whole days between two builds (0 when unknown). */
export function daysBetween(olderCode, newerCode) {
  const a = buildDate(olderCode);
  const b = buildDate(newerCode);
  if (!a || !b) return 0;
  return Math.max(0, Math.floor((b - a) / 86400000));
}
