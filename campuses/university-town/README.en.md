# GDUT Campus Explorer · University Town

[简体中文](./README.md) · **English** · [Detailed routes and modeling notes in Chinese](./GUIDE.zh-CN.md)

Explore Guangdong University of Technology’s University Town campus in your browser. Walk from East Hall 8 to the First Canteen, cycle to a pickup basketball game, or drive the outer ring road at night. You can also export any of five real-time aerial tours as an MP4.

[Quick start](#quick-start) · [Campus districts](#campus-districts) · [Routes to try](#routes-to-try) · [Controls](#controls) · [Aerial tours and video](#aerial-tours-and-video) · [Development and models](#development-and-models)

![The teaching district highlighted on the campus map](./previews/region-teaching.jpg)

## Quick start

**Play offline** — Download and extract the repository. Open `campuses/university-town/dist/地球online-广工.html` in a WebGL 2 browser. The file includes the scene and textures. The default starting point is the **East 8, room 532 (东八 532)**. Change it in **设置中心 → 宿舍与出发**. Click **进入游戏** to enter. Press Space to skip the opening sequence.

**Run locally** — Install Node.js 22.13+ and npm. From the repository root, run the following commands.

```sh
npm ci
npm run dev -w gdut-walk
```

Open the [local campus](http://127.0.0.1:5138/) and keep the terminal open. If the port is busy, use the address printed by Vite. On subsequent runs, use `npm run dev` inside `campuses/university-town/`.

## GDUT Racing Club

Choose 广工竞速俱乐部 at launch, click the checkered flag, or open **K → 趣味彩蛋 → 选赛道**. The [East–West Campus Rally](./dist/地球online-广工.html#ring-race?track=campus) covers 6.34 km in 100 checkpoints, passing the library, Administration Building, lakeshore, cricket stadium, west dorms, Dining Hall 1 and East 8 before returning under the flyover. The original ring keeps all 86 checkpoints and past times.

For a different challenge, [cycle from East 8 to Teaching Building 6](./dist/地球online-广工.html#ring-race?track=morning) in 90, 60 or 45 seconds. Press **2** for high gear. In the [landmark race](./dist/地球online-广工.html#ring-race?track=free), choose your own roads from South Gate to the library, gym, first dining hall and East 8, in that order.

Each event has three sectors and its own star targets. A new personal best saves a replay on this device for that course and vehicle. All seven events work offline. Shared rankings and invitations require a common server. Run `npm run race:lan` with Node.js 22.13+ or 24+ for a local network session using the production build. Existing D1 deployments need a [one-time database update](./race/README.md#公网版).

## Campus districts

Click the cube icon or **全校鸟瞰**, or press **G** or **V** to open the campus map. In the district bar (a dropdown on narrow screens), choose **当前位置** to see your surroundings, or pick a district and then a close-up in the second row. Click a landmark to move your character. Press **G** to see the whole campus again, or **V**, **Esc** or **E** to return to ground level.

The [map menu](./src/campusRegions.js) has seven districts and 38 close-ups. Append a fragment from the last column to the local URL to preselect a district. Try the [East Residences overview](http://127.0.0.1:5138/#region-east).

| District and menu label | Close-ups | URL fragment |
| --- | --- | --- |
| East Residences · 东区 | Building directory, faculty apartments, Second Canteen, East Hall 8, third-floor walkways, East Halls 9–11, First Canteen and supermarket, east passage | `#region-east` |
| West Residences · 西区 | Residences and dining halls | `#region-west` |
| Culture and Sports · 文体区 | Gymnasium, sunken courts, pool, Nanting Gate courts, cricket field, north track, cultural center, Northwest Gate and South Gate 1 | `#region-culture` |
| Teaching · 教学区 | Classroom buildings, Technology Building, Buildings 1 and 2, [Lecture Hall 1](http://127.0.0.1:5138/#lecture-hall), lecture hall galleries, Innovation Valley, World Crossroads, road network | `#region-teaching` |
| Labs and Research · 实验科研区 | Engineering and lab buildings, central skywalk, engineering skybridge, lab skybridge | `#region-research` |
| Recreation and Administration · 休闲行政区 | Library, sports grounds, Complex Building, lake bridges, Administration Building, South Gate Plaza, South Gate | `#region-leisure` |
| Nan’er Road Park · 南二路公园 | Lakeside trail, southern woodland | `#region-park` |

[East Residences](./previews/region-east.jpg) · [Teaching district](./previews/region-teaching.jpg) · [Classroom buildings](./previews/teaching-map.jpg)

## Routes to try

- **Visit the Technology Building** — Inspect the roof lattice and open courtyard [from the west](./dist/地球online-广工.html#tech-view). Switch to first person with **C** [under the palms](./dist/地球online-广工.html#tech) or walk [across the bridge from Building 4](./dist/地球online-广工.html#tech-bridge) to the glass doors.
- **Study in Innovation Valley** — Start in Room 101 of Building 4 (教四 101). Walk up to a desk and press **E** to sit or stand. Take the outside stairs to the third floor and cross the study bridge to Building 6. [Classrooms and stairs](./previews/classrooms.png) · [Courtyards at night](./previews/classrooms-night.png)
- **First visit** — Start at the South Gate, press **R** and choose the library atrium (图书馆中庭). Follow the gold arrows inside. Press **G** and choose **当前位置** to see your surroundings. Press **P** for a screenshot without controls.
- **Visit the labs** — Open the [lab directory](./dist/地球online-广工.html#lab-atlas) to visit floors 2–8 of Engineering Halls 1–4 (工一至工四) and Laboratory Buildings 1–4 (实一至实四). From the [west lobby of Engineering Hall 1](./dist/地球online-广工.html#computer-lobby), go to the elevator on the right. Press **E** to enter and **E** again to choose a floor.
- **Explore East Halls 9–11** — Click a yellow marker in the [aerial view](./dist/地球online-广工.html#east9-11) to cross a covered bridge between wings. Start [outside Room 522 in East Hall 9](./dist/地球online-广工.html#east9-522) and press **E** to open the door.
- **Rest in a dorm** — Start in [East Hall 8, room 532](./dist/地球online-广工.html#532). Press **E** at a ladder or **Z** at a desk to sleep. Press **L** to toggle the room lights, **C** to switch views and **E** to get up.
- **Lunch on campus** — Start at the east passage by East Hall 8 (东八东侧通道). Press **R** and choose the First Canteen (第一饭堂). Press **E** at a counter to order, then find an empty seat.
- **Explore the west canteens** — Look up at the starry canopy in [Canteen 3](./dist/地球online-广工.html#sanfan) or visit the [second floor of Canteen 4](./dist/地球online-广工.html#sifan-2f) to see the branching ceiling lights. Both buildings open to the north and have stairs at the south end. Press **N** for the night view. [See both interiors and entrances](./previews/west-dining.png).
- **Pickup basketball** — Press **B** to ride a bike and **R** to navigate to Court B (篮球场 B 区). Press **E** to dismount by the east entrance. Find Ajie (阿杰) inside and press **E** to play.

## Controls

| Action | Input |
| --- | --- |
| Move, run, look around | WASD or arrow keys, hold Shift to run, drag to look |
| Interact, get off a vehicle, close a dialog | E to interact or dismount, Esc to close |
| Search and navigate | M opens instant travel. R opens directions or stops an active route. Switch modes without losing your search. |
| View maps | G or V opens the campus map. Choose 当前位置 for a local view. Scroll to zoom and right-drag to pan the campus map |
| Campus vehicles | Find cars in parking bays and bikes in parking areas. Press E or tap the gold button to get in. Press E again to park where you stop. The browser remembers parked positions locally. |
| Return a vehicle | Press K and choose 回收车辆 in the car or bike section. Taking another personal car returns your previous one automatically. Borrowed vehicles stay where you parked them. |
| Car horn | Tap Q for a short honk or hold it for a longer one. On touchscreens, use the horn button. |
| Camera, bike, car | Walking starts in third person. C switches to first person. B summons your bike, F summons the selected car (Audi A5 / BMW M4 / Xiaomi SU7 Max / Toyota AE86 / Mazda MX-5 NA roadster / Mercedes-Benz E 300 Exclusive / GDUT FSAE). Space brakes. |
| Hidden emblems | Press **K → 趣味彩蛋 → 隐藏校徽** and select a number for a clue. You automatically collect gold emblems when you walk, cycle or drive close to them on the same floor. Collect them in any order. This browser saves your progress. |
| GDUT FSAE | Complete the University Town quiz or collect all emblems on any one campus to unlock all six liveries at once. Choose the black and silver 07, the silver and blue E59, or one of four 989 designs (Champion Red and Gold, Team Jersey, Finish Line, Playbook). If you already unlocked the car, all six are available in your garage. You can preview and save any livery before unlocking the car. All six share the same [Racing Club](./dist/地球online-广工.html#ring-race) records on each course. |
| Bike gears and bell | Press 1 or 2 for a 30 or 50 km/h limit. Press Q to ring the bell. You can also tap the numbers and bell above the speedometer. |
| Headlights | Press L to turn the lights on or off. Press I or tap 远光 to toggle high beams. The button turns blue when high beams are on. |
| Car stereo | Press J to play or pause and `[` or `]` to change tracks. Click the song title to seek, adjust music volume or choose local audio files. |
| Weather, time and photos | T for clear skies, rain, light snow, heavy snow or sunset, N for day or night, P to save a PNG |
| Fireworks | At night, look up outdoors and press Y or choose 放烟花 in the weather menu. The 2-minute 47-second show opens with a golden sanjakudama. Red and gold fans, rainbow trails and ice-blue cascades each appear once, followed by a tree of multicoloured smoke and silver sparks and a series of layered shells. Glints race around a blue shell before a second burst. Two fireworks spell out Chinese phrases. In a tribute to the men’s basketball team, eleven jersey numbers circle Chen Guohao’s 23 as the players’ names and coach Yu Guanglong’s name appear in the sparks. The numbers converge and burst into a scene of the team’s 2023 championship. After the university emblem, a phoenix spreads its wings above the golden letters GDUT. Its feathers shade from deep blue to jade green. The finale arches “HAPPY NEW YEAR” above a golden “2027” as twelve bursts light up a blue and gold ring. Press Y again to stop. |
| Basketball Easter egg | Open Settings or press K, select 趣味彩蛋 and hold the basketball for 2.5 seconds. Release early to cancel. The 12-second show plays once, then returns to the basketball without changing the campus weather or time of day. |
| [Precision skydive](http://127.0.0.1:5138/#skydive) | Press **K** and select 趣味彩蛋 → 高空跳伞. Aim for the north athletics field. Press **F** to jump, use **WASD** to steer, drag to turn the view, hold **Shift** to descend faster and press **Space** to deploy the canopy. After landing, keep walking or try again. |

On touchscreens, move with the lower-left joystick, drag to look around and pinch to zoom the map. If keyboard controls stop responding, click the scene to return focus to the game.

## Aerial tours and video

Press **X** to launch or land the drone, or [start at the lake pier](./dist/地球online-广工.html#drone). Press **C** to switch between chase and [first-person view](./dist/地球online-广工.html#drone?view=fpv). Scroll or pinch to adjust chase distance or zoom from 1× to 3×. Tap 增稳 to keep the horizon level. Use WASD to move, Space to climb, Q to descend, Shift to boost and P to take a photo.

Press **1 / 2 / 3** or tap the flight panel to select slow, cruise or sport mode. Cruise starts at 30 m/s. Hold **Shift** in sport mode to reach 84 m/s in level flight. Adjust the rotor and wind sounds together with the drone volume slider in Settings.

Open the menu beside **航拍** and select a film to start playback. Reopen the menu to choose a chapter or select **从头巡游** to restart. Press **H** to exit or start the last selected film from the beginning. Press Space to pause or resume and use the left and right arrows to change segments.

| Tour and menu label | Duration | Highlights |
| --- | --- | --- |
| Continuous flight · 一镜到底 | 3 min 36 sec | Leave the South Gate, circle the library and East Hall 8, then return along the lake |
| Short film · 航拍短片 | 1 min 06 sec | Eleven shots of the entrance, running track, lake and more |
| Campus film · 广工宣传片 | 2 min 11 sec at the default 2× speed | 31 chapters with a close-up of the Innovation Valley entrance stone, a flight through the courtyard galleries and a view over the Crossroads of the World |
| [Scenic flight · 舒缓航拍](./dist/地球online-广工.html#flight?tour=scenic) | 38 sec at the default 1× speed | One continuous flight over the East Residences, Innovation Valley, teaching area and South Gate, from the North Athletics Field to the library. The camera keeps the horizon level. On-screen titles are off by default. |
| [Landmark flight · 地标航拍](./dist/地球online-广工.html#flight?tour=landmark) | 1 min 16 sec at the default 1× speed | Fly from the North Athletics Field past the east canteens, East Hall 8, the campus footbridge and the teaching area. Pass the inscription stone at the South Gate and the lake fountain on the way to the library. |

You can also start the game with **航拍 · 舒缓航拍** (8 chapters) or **航拍 · 地标航拍** (11 chapters). Select **完整影片** for the entire take, or jump to a chapter and choose **当前章节** to export an excerpt.

Select **导出视频** on the playback bar. Choose the clip range, landscape or portrait orientation, resolution and frame rate, then click **导出 MP4**. The output is a silent H.264 video. Use a desktop browser with WebCodecs and H.264 encoding support and keep the tab open until export finishes. [Detailed export steps and chapter links in Chinese](./GUIDE.zh-CN.md#导出航拍视频)

## Development and models

Run these commands from `campuses/university-town/`.

| Command | Purpose |
| --- | --- |
| `node --test` | Run the automated tests |
| `npm run build` | Rebuild `dist/` and the standalone HTML file |
| `npm run preview` | Serve the production build locally |

[Application entry point](./src/main.js) · [District definitions](./src/campusRegions.js) · [Flight controls](./src/campusFlight.js) · [Module guide in Chinese](./GUIDE.zh-CN.md#模型和开发)

**Static GLB models** — [East Hall 8](./models/GDUT-East8.glb) · [First Canteen](./models/GDUT-First-Canteen.glb) · [Library](./models/GDUT-Library.glb). With the development server running, open the [model exporter](http://127.0.0.1:5138/tools/export.html) to generate new files.

The campus is modeled from photos, aerial footage and sketches. Some buildings have exterior views only. Dimensions and routes are approximate and intended for gameplay. The reference photos and videos stay local and are optional for running the project. [Modeling notes in Chinese](./GUIDE.zh-CN.md#参考资料与建模范围)
