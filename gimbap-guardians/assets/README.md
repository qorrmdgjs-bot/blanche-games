# Procedural assets

Gimbap Guardians currently generates original art in code; this directory does not contain an external asset pack. [WorldArt](../../src/art/WorldArt.ts) draws the three upright terrain themes and map scenery. [PreviewArt](../../src/art/PreviewArt.ts) renders miniature real layouts. [FoodArt](../../src/art/FoodArt.ts) draws gimbap and lunchboxes; [UnitArt](../../src/art/UnitArt.ts) supplies enemy and tower graphics. Texture names are centralized in [textures](../../src/textures.ts).

[Soundscape](../../src/logic/soundscape.ts) synthesizes the original 19.2-second music and distinct weapon PCM. [Audio](../../src/audio.ts) owns browser playback lifecycle and connects preferences and gameplay; [audio logic](../../src/logic/audio.ts) bounds and throttles voices. There are no downloaded music files or required external media.

Future replacements must have documented provenance and permission, preserve upright proportions and texture keys, and retain readable small silhouettes. Keep browser decoding failures recoverable, respect independent mute/music/effects settings, and avoid network dependencies. Run the [quality checks](../../QUALITY.md) after replacement.

## Korean travel destinations

Gwanghwamun (`petal`) uses three gate passages and a courtyard detour. Hangang (`pond`) uses two dry bridges across blocked water. Both are available from the collapsed travel menu as six-wave quick picnics, with destination-preserving retries and no campaign, daily, or legacy rewards. Campaign locks are unchanged.

These original procedural scenes are stylized fictional picnics, not faithful maps or statements about food permission. Gwanghwamun is the main gate of Gyeongbokgung; Hangang draws on Seoul riverside parks. Sources: [Royal Palaces](https://royal.khs.go.kr/ROYAL/contents/menuInfo-gbg.do?grpCode=gbg), [Seoul Hangang parks](https://hangang.seoul.go.kr/www/park/list.do?mid=426).
