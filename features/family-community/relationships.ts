/** Arabic, French, English. */
export type Copy = [string, string, string];

export const relationships = {
  mother: ['الأم', 'Mère', 'Mother'],
  father: ['الأب', 'Père', 'Father'],
  sibling: ['أخ أو أخت', 'Frère ou sœur', 'Sibling'],
  spouse: ['الزوج أو الزوجة', 'Conjoint', 'Spouse'],
  child: ['ابن أو ابنة', 'Enfant', 'Child'],
  relative: ['قريب آخر', 'Autre proche', 'Other relative'],
} satisfies Record<string, Copy>;

export type Relationship = keyof typeof relationships;
