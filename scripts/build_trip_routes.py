"""Draw the field trip of December 2026 on real roads.

    python scripts/build_trip_routes.py

Run it on a computer with open internet (the route and place servers are not
reachable from every network). It reads the trip from two tables:

  public/data/trip_places.csv  the towns and the twelve facilities, with points
  public/data/trip_days.csv    each day's drive as a chain of stops (A>B>C);
                               mode 'foot' marks a visit made on foot (no road drawn)

and it:

  1. finds each town on OpenStreetMap (Nominatim), so the towns sit where the
     map says they are; only a town or village counts (not the district around
     it), and a match more than 25 km from the point already in the table is
     not used, and is listed for checking. The facilities keep the points taken
     from Google Maps. With --no-geocode the points in the table are used as
     they are;
  2. asks the OpenStreetMap route server (OSRM) for the road from stop to stop,
     day by day, so each line follows the trunk and regional roads;
  3. writes public/data/trip_routes.geojson: one line a day, with its date and
     its length in km, thinned to points about 150 m apart.

Standard library only. Takes about two minutes (the place server asks for one
question a second).
"""
import csv
import json
import math
import os
import sys
import time
import urllib.parse
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, 'public', 'data')
UA = {'User-Agent': 'my-strava-journey/1.0 (github.com/hpgerald/my-strava-journey)'}
OSRM = 'https://router.project-osrm.org/route/v1/driving/'
NOMINATIM = 'https://nominatim.openstreetmap.org/search?'


def get(url):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.loads(r.read().decode('utf-8'))


def km_between(a, b):
    (la1, lo1), (la2, lo2) = a, b
    p = math.pi / 180
    h = math.sin((la2 - la1) * p / 2) ** 2 + math.cos(la1 * p) * math.cos(la2 * p) * math.sin((lo2 - lo1) * p / 2) ** 2
    return 12742 * math.asin(math.sqrt(h))


def thin(pts, tol=0.0014):
    """Douglas-Peucker on [lng, lat] points; tol in degrees (about 150 m)."""
    if len(pts) < 3:
        return pts
    keep = [False] * len(pts)
    keep[0] = keep[-1] = True
    stack = [(0, len(pts) - 1)]
    while stack:
        i, j = stack.pop()
        (x1, y1), (x2, y2) = pts[i], pts[j]
        dx, dy = x2 - x1, y2 - y1
        n = math.hypot(dx, dy)
        best, k = -1, -1
        for m in range(i + 1, j):
            x, y = pts[m]
            # a day that ends where it began (out and back) is measured from that point
            d = abs(dy * x - dx * y + x2 * y1 - y2 * x1) / n if n > 1e-9 else math.hypot(x - x1, y - y1)
            if d > best:
                best, k = d, m
        if best > tol:
            keep[k] = True
            stack += [(i, k), (k, j)]
    return [[round(p[0], 5), round(p[1], 5)] for p, f in zip(pts, keep) if f]


def main():
    geocode = '--no-geocode' not in sys.argv
    with open(os.path.join(DATA, 'trip_places.csv'), encoding='utf-8') as f:
        places = list(csv.DictReader(f))
    with open(os.path.join(DATA, 'trip_days.csv'), encoding='utf-8') as f:
        days = list(csv.DictReader(f))
    at = {p['place']: (float(p['lat']), float(p['lng'])) for p in places}

    if geocode:
        print('Finding the towns on OpenStreetMap...')
        for p in places:
            if p['kind'] != 'town':
                continue
            hit = None
            for q in (f"{p['place']}, {p['region']}, Tanzania", f"{p['place']}, Tanzania"):
                time.sleep(1.1)
                try:
                    r = get(NOMINATIM + urllib.parse.urlencode({'q': q, 'format': 'jsonv2', 'limit': 3, 'countrycodes': 'tz'}))
                except Exception as e:  # noqa: BLE001
                    print(f'  {p["place"]}: no answer ({e})')
                    r = []
                for c in r:
                    # a town, not the district around it: a district's middle can sit far from its town
                    if c.get('category') != 'place' or c.get('type') not in ('city', 'town', 'village', 'hamlet', 'suburb', 'quarter', 'neighbourhood'):
                        continue
                    pt = (float(c['lat']), float(c['lon']))
                    if km_between(pt, at[p['place']]) <= 25:
                        hit = pt
                        break
                if hit:
                    break
            if hit:
                moved = km_between(hit, at[p['place']])
                print(f"  {p['place']:<14} found, {moved:4.1f} km from the old point")
                at[p['place']] = hit
                p['lat'], p['lng'] = f'{hit[0]:.4f}', f'{hit[1]:.4f}'
            else:
                print(f"  {p['place']:<14} NOT FOUND within 25 km: kept the old point, please check")
        with open(os.path.join(DATA, 'trip_places.csv'), 'w', encoding='utf-8', newline='') as f:
            w = csv.DictWriter(f, fieldnames=list(places[0].keys()), lineterminator='\n')
            w.writeheader()
            w.writerows(places)

    print('Asking for the roads, day by day...')
    feats = []
    total = 0.0
    for d in days:
        if not d['stops']:
            continue
        if d.get('mode') == 'foot':  # a visit made on foot: no road to ask for
            print(f"  {d['date']}  on foot   {' > '.join(d['stops'].split('>'))}")
            continue
        names = d['stops'].split('>')
        missing = [n for n in names if n not in at]
        if missing:
            sys.exit(f"{d['date']}: unknown stop {missing}; add it to trip_places.csv")
        coords = ';'.join(f'{at[n][1]:.5f},{at[n][0]:.5f}' for n in names)
        r = None
        for attempt in range(3):
            try:
                r = get(f'{OSRM}{coords}?overview=full&geometries=geojson&continue_straight=false')
                break
            except Exception as e:  # noqa: BLE001
                print(f"  {d['date']}: retry ({e})")
                time.sleep(3)
        if not r or r.get('code') != 'Ok':
            sys.exit(f"{d['date']}: the route server gave no road ({r and r.get('code')})")
        route = r['routes'][0]
        km = route['distance'] / 1000
        line = thin(route['geometry']['coordinates'])
        planned = d.get('planned') == '1'
        if not planned:
            total += km
        print(f"  {d['date']}  {km:6.0f} km  {' > '.join(names)}{'  (planned)' if planned else ''}")
        feats.append({'type': 'Feature', 'properties': {'date': d['date'], 'stops': d['stops'], 'km': round(km, 1), 'planned': 1 if planned else 0},
                      'geometry': {'type': 'LineString', 'coordinates': line}})
        time.sleep(1)
    out = {'type': 'FeatureCollection', 'source': 'OpenStreetMap roads, routed by OSRM', 'features': feats}
    with open(os.path.join(DATA, 'trip_routes.geojson'), 'w', encoding='utf-8') as f:
        json.dump(out, f, separators=(',', ':'))
    print(f'Wrote public/data/trip_routes.geojson: {len(feats)} days, {total:,.0f} km driven.')


if __name__ == '__main__':
    main()
