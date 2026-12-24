"""Run from the repository root with pipeline/.venv/Scripts/python.exe -B -I PATH/terrain.py.

Read the full Copernicus GLO-30 surface in grid.bin in metres, before the campaign
view's height exaggeration. Water is the provisional 1979 Landsat mask, excluding
hill shadows and with a modern sea fallback only in missing pixels. Generalized
geometry is for illustrative scenery only. Use the project Copernicus credit.
All coordinates are fractional 100 m grid units measured from the NW corner.
"""
import json
from pathlib import Path

from shapely.geometry import Polygon
import cv2
import numpy as np

grid = Path('apps/map-spike/public/grid')
out = Path(__file__).with_name('terrain.json')
H, W = 686, 931
shape = H,W
raw = (grid / 'grid.bin').read_bytes()
z = np.frombuffer(raw, '<i2', W * H).reshape(shape).astype('f4')
sea = np.frombuffer(raw,'u1',W * H,2 * W * H).reshape(shape)
obs = np.fromfile(grid / 'water1979.bin','u1').reshape(shape)
assert np.all(np.isin(obs,[0,1,255]))
wet = ((obs == 1) & (z <= 50)) | ((obs == 255) & (sea > 0))

def blur(a, sigma):
    return cv2.GaussianBlur(a, (0, 0), sigma, borderType=cv2.BORDER_REPLICATE)

# Smooth lowlands a little more than mountain slopes to suppress individual towers.
fine = blur(z, 1.23)
coarse = blur(z, 3.7)
weight = np.clip((coarse - 30) / 65, 0, 1)
base = coarse + (fine - coarse) * weight * weight * (3 - 2 * weight)
water = blur(wet.astype('f4'), .59)
# Keep major wet patches level under the contour pass.
Z = base.copy()
num, labels, stats, _ = cv2.connectedComponentsWithStats((water > .5).astype('u1'))
for k in range(1,num):
    x,y,w,h,area = stats[k]
    if area < 16:
        continue
    region = np.s_[y:y+h,x:x+w]
    mask = labels[region] == k
    Z[region][mask] = np.median(z[region][mask])
Z=blur(Z, .44)

def trace(data, threshold, minarea, tolerance, line=False):
    # Interpolate the surface before extracting selected isolines. Pad with the
    # nearest sample so contours at the map edge can end cleanly.
    n = 3
    src = np.pad(data, 3, mode='edge')
    enlarged = cv2.resize(src, None, fx=n, fy=n, interpolation=cv2.INTER_CUBIC)
    paths,_ = cv2.findContours((enlarged >= threshold).astype('u1'), cv2.RETR_LIST, cv2.CHAIN_APPROX_SIMPLE)
    for raw in paths:
        if cv2.contourArea(raw) < minarea*n*n:
            continue
        simp = cv2.approxPolyDP(raw,n*tolerance,True).reshape(-1,2)
        if len(simp) < 3:
            continue
        p = (simp.astype(float) + .5) / n - 3
        # Round jagged corners, keeping ends at the source-grid edge.
        q = np.roll(p,-1,axis=0)
        p = np.stack((.74*p+.26*q,.26*p+.74*q),axis=1).reshape(-1,2)
        if line:
            # Do not draw an invented isoline segment on the outside boundary.
            mask = (p[:,0] > -2.7) & (p[:,0] < W+2.7) & (p[:,1] > -2.7) & (p[:,1] < H+2.7)
            if not mask.all():
                first = np.flatnonzero(~mask)[0]
                p = np.roll(p,-first,axis=0)
                mask = np.roll(mask,-first)
                for part in np.split(p,np.flatnonzero(~mask)):
                    if len(part)>2:
                        yield part.round(2).tolist()
                continue
        yield np.vstack([p,p[0]]).round(2).tolist()

def lakes():
    for ring in trace(water,.5,4,.31):
        shape = Polygon(ring)
        if shape.is_valid:
            yield ring
            continue
        fixed = shape.buffer(0)
        for poly in getattr(fixed,'geoms',[fixed]):
            if poly.area < 1: continue
            yield [list(pt) for pt in poly.exterior.coords]
            for hole in poly.interiors:
                yield [list(pt) for pt in hole.coords]

result = {
    'contours': [[h,p] for h in range(40,int(Z.max())+1,40) for p in trace(Z,h,4,.31,True)],
    'hills': [[h,p] for h in (50,125,250,400) for p in trace(Z,h,8,.43)],
    'water': list(lakes())
}
for key, rows in result.items():
    rings = rows if key == 'water' else [a[1] for a in rows]
    print(key, len(rings), 'paths', sum(map(len,rings)), 'points')
    if key != 'contours':
        assert all(p[0] == p[-1] and Polygon(p).is_valid for p in rings)
for x,y in [(430.5,335.5),(387.5,377.5),(351.5,373.5),(817.5,614.5)]:
    inside = sum(cv2.pointPolygonTest(np.array(p,'f4'),(x,y),False)>0 for p in result['water'])%2
    print(f'water @ {x},{y} -> {inside}')
    if x == 430.5: assert inside == 1
    if x == 387.5: assert inside == 0
out.write_text(json.dumps(result,separators=(',',':'),allow_nan=False),encoding='utf8')
print(out,out.stat().st_size)

