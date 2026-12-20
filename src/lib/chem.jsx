// "CO2" written as chemists write it, the 2 set low (CO₂). The site's fonts have
// no subscript-two character, so the 2 is a real <sub> in running text and a
// lowered tspan inside a chart's SVG text. Strings without CO2 pass through.
const RE = /CO2/g

export function chem(t) {
  if (typeof t !== 'string' || !t.includes('CO2')) return t
  const out = []
  let last = 0, k = 0
  for (const m of t.matchAll(RE)) {
    out.push(t.slice(last, m.index), 'CO', <sub key={k++} className="sub2">2</sub>)
    last = m.index + 3
  }
  out.push(t.slice(last))
  return out
}

// the same inside SVG <text>
export function chemSvg(t) {
  if (typeof t !== 'string' || !t.includes('CO2')) return t
  const out = []
  let last = 0, k = 0
  for (const m of t.matchAll(RE)) {
    out.push(t.slice(last, m.index), 'CO', <tspan key={k++} className="sub2" baselineShift="sub" fontSize="72%">2</tspan>)
    last = m.index + 3
  }
  out.push(t.slice(last))
  return out
}
