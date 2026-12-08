// Small typesetting rules for running text: a number stays on the same line as
// its unit or month ("31 December", "21 km", "3 h"), so no line ends on a bare
// number.
const UNITS = 'January|February|March|April|May|June|July|August|September|October|November|December|km|kg|g|tonnes?|m|h|min|kudos|days?|weeks?|months?|years?|outings?|runs?|walks?|PRs?|°C|%'
const RE = new RegExp(`(\\d[\\d,.]*) (${UNITS})\\b`, 'g')
export const keepUnits = (t) => (typeof t === 'string' ? t.replace(RE, '$1 $2') : t)
