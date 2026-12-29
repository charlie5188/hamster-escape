# Hamster Escape Simulator

By day, you're a well-behaved pet hamster. When your human falls asleep, you sneak out of the cage, search the bedroom for food, and carry it home in your cheeks before dawn. Once you've stored enough to survive the winter, make your escape.

**[Play it here](https://charlie5188.github.io/hamster-escape/)**

It's a free 3D game that runs in the browser. There is nothing to install.

![The title screen](docs/title.jpg)

## Languages

English, 日本語, 简体中文 and 繁體中文. The game picks one from your browser settings. You can change it in the top-right corner of the title screen or the pause screen.

To link to a specific language, add `?lang=en`, `?lang=ja`, `?lang=zh` or `?lang=tw` to the address.

## Controls

| Key | Action |
| --- | --- |
| W A S D | Move. Keep going to climb or crawl in |
| Mouse | Look around |
| V | Switch between hamster view and third person |
| E | Use what's nearby: stuff cheeks, drink, dig, climb onto a hand. Hold to drag furniture |
| Shift | Run |
| Space | Jump, or climb out through the roof hatch. Hold to stand and look around |
| C | Lie flat to dodge the flashlight |
| F | Squeak. By day, your human answers. At night, it wakes them, or draws the flashlight away from you |
| Q | Spit one item out |
| Esc | Pause |

On a phone or tablet, use the on-screen buttons.

## Saving

The game saves every morning, in your browser only. If you leave in the middle of a day, you start again from that morning.

## Run it locally

Browsers block some files when you open `index.html` directly, so start a small web server in this folder:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Credits

- The owner: [DreamGirl](https://hub.vroid.com/characters/7231652080122377750/models/6598580773731604209) by lain, from VRoid Hub
- Her school uniform: 白百合のセーラー by [凹田商店](https://outa04.booth.pm/). It is included only as part of this game. Please don't extract or reuse it. You can get it from the shop.
- Her walking, standing still, getting out of bed and reaching: motion capture from the [CMU Graphics Lab Motion Capture Database](http://mocap.cs.cmu.edu) (created with funding from NSF EIA-0196217), via [gbionics/cmu-fbx](https://huggingface.co/datasets/gbionics/cmu-fbx). Retargeted and simplified.
- Her kneeling down and standing up again: generated with [NVIDIA Kimodo](https://github.com/nv-tlabs/kimodo) from a text prompt, then fitted to her body (`bake/pack-kneel.py`). The model is not part of the game.
- Her sleepy walk and her tiptoe walk at night: also generated with Kimodo from text prompts (`bake/pack-walk.py`). The raised heels on tiptoe are added by hand.
- Her Animal Crossing style babble: 24 syllables from [animalese-js](https://github.com/moeru-ai/animalese-js) by Neko Ayaka, MIT License (`lib/LICENSE-animalese.txt`). Repacked as `tex/voice.dat`. The recordings are AI speech (OpenAI TTS). This project is not affiliated with Nintendo.
- The hamster's spoken thoughts (`voice/`): AI speech made ahead of time. The models are not part of the game. Chinese and English: [Qwen3-TTS](https://github.com/QwenLM/Qwen3-TTS) 1.7B VoiceDesign and Base, Apache-2.0, with a voice designed from a text description. Japanese: [Irodori-TTS v5 Small](https://github.com/Aratako/Irodori-TTS), MIT License, also with a designed voice.
- The instruments in the music (`music/`): recordings from [VSCO 2 Community Edition](https://github.com/sgossner/VSCO-2-CE) by Versilian Studios, CC0. The music itself was written for this game.
- [three.js](https://threejs.org) r128, MIT License (`lib/LICENSE-three.txt`)
- Fonts: [ZCOOL KuaiLe](https://github.com/googlefonts/zcool-kuaile), [Huninn](https://github.com/justfont/Huninn) and [Mochiy Pop One](https://github.com/fontdasu/Mochiypop), SIL Open Font License 1.1 (`fonts/OFL.txt`)
- Some wood and bark textures: [Poly Haven](https://polyhaven.com), CC0
- Hardcover books, desk lamp, pencil cup, pencils and pens, eraser, cardboard box, potted plants: [Book Encyclopedia Set 01](https://polyhaven.com/a/book_encyclopedia_set_01), [Desk Lamp Arm 01](https://polyhaven.com/a/desk_lamp_arm_01), [Stationery Supplies](https://polyhaven.com/a/stationery_supplies), [Cardboard Box 01](https://polyhaven.com/a/cardboard_box_01), [Potted Plant 02](https://polyhaven.com/a/potted_plant_02), [Potted Plant 04](https://polyhaven.com/a/potted_plant_04) from Poly Haven, CC0
- Walnut, marble, cheese and strawberry: [SimReady Assets](https://huggingface.co/datasets/nvidia/simready-assets) by NVIDIA, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Resized and simplified, with smaller textures. The cheese and strawberry use this project's own colors and materials.
