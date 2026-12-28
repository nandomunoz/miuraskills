// Lowercase and without accents, so "resumé" finds "resume".
const plain = (text) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

// The skills that have the tag (any, when it is empty) and every word typed.
export function filterSkills(skills, query, tag = "") {
  const words = plain(query).split(/\s+/).filter(Boolean);
  return skills.filter((skill) => {
    if (tag && !skill.tags.includes(tag)) return false;
    const text = plain([skill.title, skill.name, skill.summary, ...skill.tags].join(" "));
    return words.every((word) => text.includes(word));
  });
}

export const allTags = (skills) => [...new Set(skills.flatMap((skill) => skill.tags))].sort();
