// The weekly refresh, every step in order, from one command:
//
//   npm run refresh -- path/to/strava_activities_raw.csv [--weather] [--all-years] [--no-books]
//
//   1. the data: rebuild from the raw export (with the data-cleaning list),
//      foot-only distance and climb, the derived tables, each day's weather
//      (--weather first fetches new weather from Open-Meteo, which needs open
//      internet), the public-data clean-up and the data checks
//   2. the statistical tests (The Habit on Trial) and the README highlights
//   3. the search and sharing data: title, descriptions, structured data,
//      sitemap, og.png and the share cards (scripts/build_seo.mjs)
//   4. the site checks and the build (npm run check)
//   5. the books: My Book and the running year's book (--all-years for every
//      year); skipped with --no-books, or when Playwright is not installed
//
// Python writes CSV files with Windows line endings; each data file is put back
// to the line endings it had before the refresh, so git shows only real changes.
import fs from 'node:fs'
import path from 'node:path'
import { spawnSync, spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const DATA = path.join(ROOT, 'public', 'data')
const args = process.argv.slice(2)
const raw = args.find((a) => !a.startsWith('--'))
const flag = (f) => args.includes(f)
if (!raw || !fs.existsSync(raw)) {
  console.error('usage: npm run refresh -- path/to/strava_activities_raw.csv [--weather] [--all-years] [--no-books]')
  process.exit(1)
}

const python = ['python3', 'python'].find((p) => spawnSync(p, ['--version'], { stdio: 'ignore' }).status === 0)
if (!python) { console.error('Python 3 is needed for the data steps.'); process.exit(1) }

const run = (cmd, argv, env = {}) => {
  console.log(`\n> ${cmd} ${argv.join(' ')}`)
  const r = spawnSync(cmd, argv, { cwd: ROOT, stdio: 'inherit', env: { ...process.env, ...env }, shell: process.platform === 'win32' })
  if (r.status !== 0) { console.error(`\nStopped: ${cmd} ${argv.join(' ')} failed.`); process.exit(r.status || 1) }
}

// line endings as they are now, to put back after the Python steps
const csvs = fs.readdirSync(DATA).filter((f) => f.endsWith('.csv'))
const crlf = {}
for (const f of csvs) crlf[f] = fs.readFileSync(path.join(DATA, f), 'utf8').includes('\r\n')
const restoreEndings = () => {
  for (const f of fs.readdirSync(DATA).filter((x) => x.endsWith('.csv'))) {
    const p = path.join(DATA, f)
    const text = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n')
    fs.writeFileSync(p, crlf[f] ? text.replace(/\n/g, '\r\n') : text)
  }
}

// 1. the data
const env = { STRAVA_RAW: path.resolve(raw) }
run(python, ['scripts/rebuild_from_raw.py'], env)
run(python, ['scripts/apply_foot_only.py'])
run(python, ['scripts/build_derived.py'])
// the field trip of December 2026: each outing placed at its town
run(python, ['scripts/build_trip_walks.py', path.resolve(raw)])
if (flag('--weather')) run(python, ['scripts/build_weather.py'])
run(python, ['scripts/build_weather_days.py'])
run(python, ['scripts/sanitize_public_data.py'])
run(python, ['scripts/validate.py'])
// 2. the tests and the README
run(python, ['scripts/build_evidence.py'])
run(python, ['scripts/update_readme.py'])
restoreEndings()
// 3. search and sharing
run('node', ['scripts/build_seo.mjs'])
// 4. checks and build
run('npm', ['run', 'check'])

// 5. the books, printed from the built site
const hasPlaywright = (() => { try { return !!import.meta.resolve('playwright-core') } catch { return false } })()
if (flag('--no-books')) console.log('\nBooks skipped (--no-books).')
else if (!hasPlaywright) console.log('\nBooks skipped: playwright-core is not installed here. Run scripts/book_pdf.mjs where it is.')
else {
  const preview = spawn('npx', ['vite', 'preview', '--port', '4173', '--strictPort'], { cwd: ROOT, stdio: 'ignore', shell: process.platform === 'win32' })
  await new Promise((r) => setTimeout(r, 4000))
  try {
    run('node', ['scripts/book_pdf.mjs'])
    const year = JSON.parse(fs.readFileSync(path.join(DATA, 'seo.json'), 'utf8')).refreshed.slice(0, 4)
    run('node', flag('--all-years') ? ['scripts/book_pdf.mjs', '--years'] : ['scripts/book_pdf.mjs', '--year', year])
  } finally { preview.kill() }
}
console.log('\nRefresh done. Look over `git status`, then commit, push and deploy.')
