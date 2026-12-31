"""Generate local metre coordinates from a read-only OpenStreetMap API extract.

Run with Python 3.9+ from any directory. See the source URL in osm_metadata.json.
"""
import json
import math
from pathlib import Path
import sys
from xml.etree import ElementTree as ET

HERE = Path(__file__).resolve().parent
OUTPUT = HERE.parents[1] / 'src'
SOURCE = 'https://api.openstreetmap.org/api/0.6/map?bbox=113.288,23.131,113.301,23.142'
LON, LAT = 113.29470, 23.13554
LAT_RAD = math.radians(LAT)
E2 = 6.6943799901413165e-3  # WGS 84 ellipsoid
D = math.sqrt(1 - E2 * math.sin(LAT_RAD)**2)
X_SCALE = math.radians(6378137 * math.cos(LAT_RAD) / D)
Z_SCALE = math.radians(6378137 * (1 - E2) / D**3)

WAYS = {
    'boundary': [504346999],
    'buildings': [524438378, 524438379, 526804801, 526804803, 526804804, 526804805,
                  526804806, 526804818, 526804822, 526804839, 526804840, 526804841, 526804844],
    'sports': [313819921, 524438380, 1313628151, 1313628152, 313819915],
    'track_inner': [313819917],
    'roads': [526808172, 731231056, 731231057, 731231058, 731231059, 731231060, 731231061, 731231063],
    'footways': [731231062],
    'gate': [1217797674],
    'north_boundary': [679584676],
    'north_buildings': [*range(526804825, 526804839), 860894837, 860894838,
                        *range(860897602, 860897608), *range(860897609, 860897613),
                        *range(1312807660, 1312807680), 1313631698],
    'north_roads': [526808173, 530970364, *range(731236101, 731236115)],
    'bridge': [699162069],
    'stairs': [699162068, 699162070, 913677422],
    'sidewalks': [699162071, 699162072, 699348655, 701483428, 701483429, 701483430, 1595643084],
    'nearby': [245762345, 446274933, 1442118337, 245762349, 437996304,
               440039577, 443058109, 443159483, 240382530, 512341994],
    'neighbors': [605092977, 507568945, 526804802, 526804808, 526804809, 526804819,
                  526804820, 526804823, 526804824, 591495003, 860894828, 860894829, 860894831, 860894832],
}
ENTRANCES = [5069753146, 5122188035, 5154810085, 5154810089]


def project(node):
    return [round((float(node.get('lon')) - LON) * X_SCALE, 2),
            round((LAT - float(node.get('lat'))) * Z_SCALE, 2)]


def extents(p):
    x, z = zip(*p)
    return [min(x), min(z), max(x), max(z)]


def area(p):
    return round(abs(sum(x * b - a * z for (x,z), (a,b) in zip(p, p[1:]))) / 2, 2)


def main():
    osm = ET.parse(Path(sys.argv[1]) if len(sys.argv)>1 else HERE/'source.osm').getroot()
    nodes = {int(n.get('id')): project(n) for n in osm.findall('node')}
    ways = {int(w.get('id')): w for w in osm.findall('way')}
    plan = {}
    tags = {}
    for group, ids in WAYS.items():
        for i in ids:
            way = ways[i]
            pts = [nodes[int(n.get('ref'))] for n in way.findall('nd')]
            if group in ('boundary','north_boundary','buildings','north_buildings','sports','track_inner','gate'):
                assert len(pts) > 3 and pts[0] == pts[-1], f'Invalid polygon {i}'
            plan[i] = pts
            tags[i] = {t.get('k'):t.get('v') for t in way.findall('tag')
                       if t.get('k') in ['name','amenity','building','building:levels','landuse',
                                         'highway','sport','leisure','layer','bridge','lanes']}
    info = {
        'attribution':'© OpenStreetMap contributors',
        'url':'https://www.openstreetmap.org/copyright',
        'license':'https://opendatacommons.org/licenses/odbl/1-0/',
        'source':SOURCE,
        'campus':'https://www.openstreetmap.org/way/504346999',
        'north':'https://www.openstreetmap.org/way/679584676',
        'projection':{'origin_lon_lat_WGS84':[LON,LAT], 'x_east_m_per_deg':X_SCALE, 'z_south_m_per_deg':Z_SCALE},
        'boundary_local_xz_extents_m':extents(plan[504346999]),
        'boundary_area_m2':area(plan[504346999]),
        'north_boundary_local_xz_extents_m':extents(plan[679584676]),
        'north_boundary_area_m2':area(plan[679584676]),
        'entrances':{i:nodes[i] for i in ENTRANCES},
        'ways':WAYS,
        'multipolygons':{313819915:{'relation':4215169,'leisure':'track','holes':[313819917]}},
        'tags':tags,
        'notes':['北苑标绘仅为生活区，临环市东路校舍另列在 north_buildings。南、北区边界均不代表权属范围。',
                  'OSM 原始名称保留供对照，教学楼功能、学院归属与道路现状需结合学校资料判断。',
                  '北侧与南侧的部分校园道路中心线延伸到城市道路。近邻图形只作定位参考。'],
    }
    OUTPUT.mkdir(exist_ok=True)
    (OUTPUT/'plan.json').write_text(json.dumps(plan,ensure_ascii=False,separators=(',',':'))+'\n', encoding='utf-8')
    (OUTPUT/'osm_metadata.json').write_text(json.dumps(info,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    print('Projected',len(plan),'ways.', 'Bounds S:',extents(plan[504346999]), 'N:',extents(plan[679584676]))


if __name__=='__main__':
    main()
