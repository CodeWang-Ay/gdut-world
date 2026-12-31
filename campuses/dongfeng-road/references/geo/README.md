# 东风路校区地理数据

## 平面来源

[OpenStreetMap 校园数据](https://api.openstreetmap.org/api/0.6/map?bbox=113.288,23.131,113.301,23.142) 来自 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)。经筛选和投影的数据库采用 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)。

- [南苑标绘边界](https://www.openstreetmap.org/way/504346999) 包含教学区和运动区，东西约 361 米、南北约 307 米。
- [北苑生活区](https://www.openstreetmap.org/way/679584676) 东西约 453 米、南北约 214 米。此范围未完全覆盖临街建筑。模型延伸了底座，以容纳临街校舍及环市东路人行天桥。
- [田径跑道](https://www.openstreetmap.org/relation/4215169) 有内外两道轮廓。主入口、北门、运动场北门及西门保留在 osm_metadata.json 的 entrances 中。校界仅反映地图标绘范围。

## 离线复现

source.osm 包含本项目选取的 129 条地图线、所需节点和田径跑道关系。文件仅保留建模用的几何、对象编号和所需标签。使用 Python 3.9 以上版本在项目根目录运行以下命令，重新写出 src/plan.json 和 src/osm_metadata.json。

```sh
python3 references/geo/extract.py
```

投影原点为 WGS84 经度 113.29470°、纬度 23.13554°，按原点处椭球曲率换算为以米为单位的东向 X、南向 Z，并保留两位小数。节点编号与道路、建筑轮廓等分类可在 osm_metadata.json 查阅。若传入新版 OSM XML 路径，需核对对象拆分、节点顺序与下游建模代码的匹配情况。

## 北苑建筑

[学校公布的平面图](https://www.gdut.edu.cn/info/1899/9555.htm) 标示了学生宿舍组团、食堂、校医院及生活区正门。[校史天桥图文](https://xq2018.gdut.edu.cn/info/1021/1056.htm) 提供了天桥及临街立面参考。[学生公寓 8 栋启用通知](https://iec.gdut.edu.cn/info/1043/5019.htm) 提到 2 至 9 层为宿舍。[校医院简介](https://xyy.gdut.edu.cn/yyjj.htm) 载有东风路校区门诊部信息。

北苑 47 个建筑轮廓中有连体楼和共墙建筑。正门、楼号对应、门诊部及食堂位置依据校方示意图估计。楼高、立面、阳台、窗户、门廊、屋顶设备，以及架空通道均为近似建模。临街店铺名称、菜单、单车与其他小景为示意。线下寻路、就医、服务及营业信息请以学校实际安排为准。
