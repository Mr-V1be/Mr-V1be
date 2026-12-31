import { z } from "zod";

const Text = z.string().min(1);
const Id = z.string().regex(/^[a-z0-9][a-z0-9-]*$/);
const Login = z.string().regex(/^[A-Za-z0-9][A-Za-z0-9-]*$/);
const WebAddress = z.url({ protocol: /^https?$/ });

/** The live branch is overwritten on every refresh, so it can never be a branch people work in. */
const PROTECTED_BRANCHES: readonly string[] = ["main", "master"];
const LiveBranch = Id.refine(
  (name) => !PROTECTED_BRANCHES.includes(name),
  "this branch is overwritten on every refresh, choose another one",
);

/** A floor of the house: one professional skill. The scene with the same id draws it. */
const Skill = z.object({ id: Id, title: Text, lines: z.array(Text).min(1) });

/** A button under the house; the short label is for the narrow tiles of a phone. */
const Action = z.object({
  id: Id,
  label: Text,
  short: Text,
  icon: z.enum(["send", "document"]),
  url: WebAddress,
  tone: z.enum(["primary", "neutral", "secondary"]),
});

/** Public sites whose real availability is shown on the floor of one skill. */
const Monitoring = z.object({
  skill: Id,
  label: Text.refine((label) => label.includes("{up}") && label.includes("{total}"), "must contain {up} and {total}"),
  sites: z.array(WebAddress).min(1),
});

export const ProfileSchema = z
  .object({
    owner: z.object({ login: Login, name: Text }),
    headline: Text,
    availability: Text,
    /** From the roof down. */
    skills: z.array(Skill).min(1),
    /** The first one is the main contact: the roof links to it as well. */
    actions: z.tuple([Action], Action),
    monitoring: Monitoring,
    /** Images with live facts are published to this branch, so refreshes stay out of the main history. */
    liveBranch: LiveBranch,
    generatedNotice: Text.refine((notice) => !notice.includes("--"), "two hyphens end an HTML comment"),
  })
  .superRefine(({ skills, actions, monitoring }, ctx) => {
    for (const [key, entries] of Object.entries({ skills, actions })) {
      const ids = entries.map((entry) => entry.id);
      if (new Set(ids).size !== ids.length)
        ctx.addIssue({ code: "custom", path: [key], message: "ids must be unique" });
    }
    if (skills.every(({ id }) => id !== monitoring.skill))
      ctx.addIssue({ code: "custom", path: ["monitoring", "skill"], message: `there is no skill ${monitoring.skill}` });
  });

export type Profile = z.infer<typeof ProfileSchema>;
export type Skill = Profile["skills"][number];
export type Action = Profile["actions"][number];

/** The floor of this skill shows live facts, so its images are refreshed on schedule and live in their own branch. */
export function isLive({ monitoring }: Profile, { id }: Skill): boolean {
  return id === monitoring.skill;
}

/** The words of the roof, for people who do not see the picture. */
export function describeOwner({ owner, headline, availability }: Profile): string {
  return `${owner.name}. ${headline}. ${availability}.`;
}

/** The words of a floor, for the same people. */
export function describeSkill({ title, lines }: Skill): string {
  return `${title}. ${lines.join(" ")}.`;
}
