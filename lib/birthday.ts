/** Calendar date `YYYY-MM-DD`, or null when the value is not a real date. */
export function parseDob(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null;
  return `${match[1]}-${match[2]}-${match[3]}`;
}

export function ageOn(dob: string, on = new Date()) {
  const parsed = parseDob(dob);
  if (!parsed) return null;
  const [year, month, day] = parsed.split("-").map(Number);
  let age = on.getFullYear() - year;
  const currentMonth = on.getMonth() + 1;
  if (currentMonth < month || (currentMonth === month && on.getDate() < day)) age -= 1;
  return age;
}

/** Next occurrence of the birthday, including today. */
export function nextBirthday(dob: string, on = new Date()) {
  const parsed = parseDob(dob);
  if (!parsed) return null;
  const [, month, day] = parsed.split("-").map(Number);
  const start = new Date(on.getFullYear(), on.getMonth(), on.getDate());
  let next = new Date(on.getFullYear(), month - 1, day);
  if (next < start) next = new Date(on.getFullYear() + 1, month - 1, day);
  return next;
}

export function daysUntilBirthday(dob: string, on = new Date()) {
  const next = nextBirthday(dob, on);
  if (!next) return null;
  const start = new Date(on.getFullYear(), on.getMonth(), on.getDate());
  return Math.round((next.getTime() - start.getTime()) / 86_400_000);
}

export function formatBirthday(dob: string) {
  const parsed = parseDob(dob);
  if (!parsed) return dob;
  const [year, month, day] = parsed.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
