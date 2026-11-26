# protocol-injection: away from the Juno colours

Alex, 26 Nov 2026: the syringe was too close to its model from the app Juno (sage tile, lilac plunger). The shape stays almost the same; the colours change.

| What | Decision |
|---|---|
| Chosen | Variant C grey: soft teal tile `#97CACB`, grey plunger (render lit `#CFCCC8` / mid `#A9A5A0` / shadow `#85817C`), cream barrel unchanged |
| Shape | 3 graduation marks instead of 4, needle about 15 % shorter; pose and proportions unchanged |
| Render | `icon-lab/blender/out/protocol-injection-c-grey/` (`./render.sh protocol_injection c-grey`) |
| Rejected for now | A periwinkle, B soft blue (each with terracotta / coral or grey plunger); comparison sheets in `out/protocol-injection-variants/` |
| Kept | The Juno-like original in `out/protocol-injection/`, unchanged |

In the prototype: `lib/clay-icons.js` entry `protocol-injection` swapped by hand to the c-grey render (the build script now points there via FILE/DIR).
