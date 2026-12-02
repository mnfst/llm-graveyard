// A replacement sentence ("Move to gpt-6.1-sol, recommended by OpenAI.")
// boiled down to what fits a table cell ("gpt-6.1-sol"). The model's page
// keeps the whole sentence; a cell that cannot be made short stays empty.

const MAX = 80;

/** What the gateways say when they only stop serving a model. */
const ANY_OTHER = /stops serving it|sends its calls to a replacement model/;

function clean(text: string): string {
  return text.trim().replace(/\.$/, "").trim();
}

/** The models a replacement names, from the provider's own words. */
function named(text: string): string | null {
  const whole =
    /^Move to (.+?), recommended by [^,]+\.?$/.exec(text)?.[1] ??
    /^Recommended by [^:]+: (.+)$/.exec(text)?.[1];
  if (whole && clean(whole).length <= MAX) return clean(whole);
  const first = /^Move to ([^\s,(]+)/.exec(text)?.[1];
  return first ? clean(first) : null;
}

/** The short "use instead" of a replacement, or null when it names none. */
export function shortReplacement(text: string | null | undefined): string | null {
  if (!text) return null;
  if (ANY_OTHER.test(text)) return "another model it lists";
  const short = named(text);
  return short && short.length <= MAX ? short : null;
}
