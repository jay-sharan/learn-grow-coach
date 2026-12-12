import data from "../../coaching-practice-scenarios-100.json";

export type Question = {
  id: string;
  type: "open_ended" | "summary_and_question";
  question: string;
  summary?: string;
};

export type Scenario = {
  id: string;
  title: string;
  scenario: string;
  questions: Question[];
};

export type Theme = {
  slug: string;
  name: string;
  scenarios: Scenario[];
};

const slugify = (text: string) =>
  text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export const siteTitle = data.title;

export const themes: Theme[] = data.themes.map((t) => ({
  slug: slugify(t.theme),
  name: t.theme,
  scenarios: t.scenarios as Scenario[],
}));

export const allScenarios = themes.flatMap((theme) =>
  theme.scenarios.map((scenario) => ({ theme, scenario })),
);

export const idsByTheme: Record<string, string[]> = Object.fromEntries(
  themes.map((t) => [t.slug, t.scenarios.map((s) => s.id)]),
);
