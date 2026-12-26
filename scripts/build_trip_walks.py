"""Place the outings of the field trip (December 2026) at their towns.

    python scripts/build_trip_walks.py path/to/strava_activities_raw.csv

Reads each outing of the trip's days from the raw export, finds the town (or
the facility, when the walk started at a facility outside a town) nearest to
where it began, and writes public/data/trip_walks.csv: the date, the outing,
the place name and its distance. Only the place name is kept, never the
outing's own point. Run by the weekly refresh after rebuild_from_raw.py.
"""
import csv
import math
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, 'public', 'data')


def km_between(a, b):
    (la1, lo1), (la2, lo2) = a, b
    p = math.pi / 180
    h = math.sin((la2 - la1) * p / 2) ** 2 + math.cos(la1 * p) * math.cos(la2 * p) * math.sin((lo2 - lo1) * p / 2) ** 2
    return 12742 * math.asin(math.sqrt(h))


def main():
    raw = sys.argv[1]
    places = list(csv.DictReader(open(os.path.join(DATA, 'trip_places.csv'), encoding='utf-8')))
    days = [d['date'] for d in csv.DictReader(open(os.path.join(DATA, 'trip_days.csv'), encoding='utf-8')) if d.get('planned') != '1']
    first, last = min(days), max(days)
    acts = {a['date'][:16]: a for a in csv.DictReader(open(os.path.join(DATA, 'activities.csv'), encoding='utf-8'))}
    towns = [(p['place'], (float(p['lat']), float(p['lng']))) for p in places if p['kind'] == 'town']
    facs = [(p['place'], (float(p['lat']), float(p['lng']))) for p in places if p['kind'] == 'facility']
    out = []
    for r in csv.DictReader(open(raw, encoding='utf-8-sig')):
        d = r['start_local'][:10]
        if not (first <= d <= last) or not (r.get('start_lat') and r.get('start_lng')):
            continue
        a = acts.get(r['start_local'].replace('T', ' ')[:16])
        if not a:
            continue  # left out of the analysis (data cleaning)
        pt = (float(r['start_lat']), float(r['start_lng']))
        t = min(towns, key=lambda x: km_between(pt, x[1]))
        f = min(facs, key=lambda x: km_between(pt, x[1]))
        # a walk at a facility outside a town is placed at the facility
        if km_between(pt, f[1]) < 1.0 and km_between(pt, t[1]) > 3:
            place = f[0]
        elif km_between(pt, t[1]) <= 25:
            place = t[0]
        else:
            sys.exit(f'{r["start_local"]}: no trip place within 25 km; add the town to trip_places.csv')
        out.append([d, a['activity_key'], a['sport_type'], place, a['distance_km'], 'The field trip'])
    with open(os.path.join(DATA, 'trip_walks.csv'), 'w', encoding='utf-8', newline='') as fh:
        w = csv.writer(fh, lineterminator='\n')
        w.writerow(['date', 'activity_key', 'sport_type', 'place', 'distance_km', 'source_page'])
        w.writerows(out)
    print(f'wrote public/data/trip_walks.csv: {len(out)} outings from {first} to {last}')


if __name__ == '__main__':
    main()
