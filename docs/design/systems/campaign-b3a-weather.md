# B3A · Overcast and rain

**Current weather contract.** See the [implementation plan](campaign-b3a-weather-plan.md) and [shared ground surfaces](campaign-ground-surfaces.md). This extends [daylight](campaign-daylight.md), [water](campaign-water.md) and [Evening](campaign-3d-phase-b.md#b4a--readable-night). Day is the default. Auto, Overcast, Rain and Evening are explicit choices in Settings.

## Built

The merged renderer includes C1 ground and C2 architecture. The capture runner can force fixed lights with `--daylight overcast` and `--daylight rain` ([runner notes](../../../scripts/campaign-3d/README.md#weather-checks)). Exercise Auto separately through the game because it selects an existing light from the current state.

- **Light.** Both palettes are in `campaign-daylight.ts`. A preset may carry `wetness` and `streaks`, and only Rain does. Overcast needs no role texture or extra shader.
- **Wet surfaces.** `Weather` in `campaign-weather.ts` is a `SurfaceConsumer` with one table of looks, one row per role. The live view tells it the light through the optional `daylight` call. While dry it changes no material and uploads nothing. The first Rain adds a second version of the tagged materials and sends the board grid and the horizon sheet once. Later switches reuse both. Unknown and Water stay as they are, and paint, rails, walls and glass have no role, so they stay dry.
- **Edges.** Each role is read exactly and only the looks are blended. The sheen falls to zero at the edge of its own surface, so a wet lane puts no shine on the soil or water beside it.
- **Streaks.** `campaign-rain.ts` draws 900 short lines in one extra call, on the street clock. They show in City only and stop while a tool is in hand, with reduced motion, and when the clock gives up on a slow computer. The wet look stays.
- **Evening.** The Evening hook used to fix the shader key it found first. It now asks each time, so the two hooks can be put on in either order.
- **Soil and grass** darken by nearly the same amount (0.78 and 0.85). Their roles change along straight 100 m cell edges where the painted colours fade into each other, so a stronger difference drew a checkerboard over open land.

**First Rain.** The live model retains compact surface tags even when opened dry. Attach the consumer on demand and [replay missing grids](campaign-ground-surfaces.md#legacy-producer-and-first-rain) for the current board and visible horizon after resolving the scene. A lighting change alone must preserve the model and shadow cache. Subsequent pans and state replacements follow the normal layout invalidation. Untagged geometry, including near factory roof faces and old houses, stays dry.

For the merged renderer see the [joint baseline](../../../scripts/campaign-3d/joint-baseline.md).

### Earlier B3A comparison before joint acceptance

**Checked** with SwiftShader at 1280 × 720. Seven views match the foundation `3848bee` pixel for pixel in Day, with the consumer absent and with it present and dry, and in Evening with it present and dry. Seven views went Day → Overcast → Rain → Evening → Day and back, twice, with every light returning exactly and no growth in programs, textures or uploads. The 13-stop tour was run in Rain for `luohu-1988` and `wide-1988` only, before the complete producer was merged. Median repaint over four runs of `overview` and `wide-1988`, one of `luohu-1988`:

| View | Day | Rain, still |
|---|---:|---:|
| `overview` | 232–292 ms | 295–374 ms |
| `luohu-1988` | 252 ms | 301 ms |
| `wide-1988` | 331–363 ms | 391–526 ms |

One of the four software `overview` runs in Rain missed its 350 ms limit. The first Rain sends 5.2 MB of roles. While it rains, a pan that uncovers new land sends the whole 4.8 MB horizon sheet again, because this version of Three.js has no partial upload for it.

Those early runs excluded hardware and joint C1/C2 comparisons. The software clock stopped the streaks after about 20 frames, so these numbers cannot establish their hardware frame rate.

## Experience

The same district should feel different before the first streak moves. Overcast leaves the city dry under softer light, with a cooler sky and less contrast between sunlit and shaded walls. Rain adds humid distance, visibly wet paved streets and darkened soil. Keep roof lines, signs, the riverbank and active construction readable. Preserve the distinctions C1 and C2 create at playing distance. Compare both new settings with the ordinary view at actual size.

This is an optional, remembered view of the live 3D campaign. Auto reads the existing turn state. It creates no forecast, historical weather claim, flood, disaster, traffic, production or movement effects. No save migration, simulation RNG, 2D map changes, atlas dependency or new tutorial gate. Moving clouds, lightning, seasonal water levels, animated reflections, night rain and headlights stay outside B3A.

## One choice in Settings

Use the existing Settings → View / 景观 control in both menus. Show one selected button with keyboard focus and a programmatic pressed state. Wrap into two rows on narrow layouts without hiding text or changing order. Do not require the scene to be open when choosing. Keep the same preference across languages and UI themes.

| Stored value | English | 简体中文 | Renderer preset | Appearance |
|---|---|---|---|---|
| `auto` | Auto | 自动 | Varies | Explicit opt-in to turn-based scenery |
| `day` | Day | 白天 | `golden-afternoon` | Default steady daylight, dry |
| `overcast` | Overcast | 阴天 | `overcast` | Diffuse daylight, haze, dry |
| `rain` | Rain | 雨天 | `rain` | Overcast light, wet materials and optional streaks |
| `evening` | Evening | 傍晚 | `evening` | Existing night lighting, dry |

**Auto** selects Overcast while a pending `event.typhoon` card is present. With no card it starts clear in January 1979 and uses a deterministic hash of each later campaign month. May through September use Rain and Overcast weights of 16% and 24%, respectively. Other months use 8% and 18%. The remaining weight gives Day. These weights are illustrative art direction. They make no claim about observed weather or storm frequency. Auto never selects Evening. With no state it uses Day. An explicit fixed choice always wins, including while the card is pending.

The help text reads “Changes only the 3D view. Weather has no effect on the city.” / “只改变三维景观。天气不影响城市运行。” Show one language at a time. Reduced motion keeps wet surfaces and hides moving streaks.

Keep `sz.slice-ui.time-of-day`. Store the chosen mode, including an explicit `auto`, independently of the light it resolves to. Day is the default for new players and for missing, unreadable or unsupported values. A blocked write keeps the session choice. Only the five rows above can be persisted. Keep development presets out of Settings. Leave `ambientMode = 'none'`. Settings changes preserve camera, scene, selection, pending orders, draft and presentation.

## Renderer contract

1. Extend the existing `DaylightPresetId` and preset table with two named static palettes. Keep the 7A sun direction, shadow camera and shadow cache. Adjust hemisphere balance, sunlight intensity, background and the current span-relative fog planes. Start with the same sun geometry and unchanged exposure. Do not wash out distant land or obscure the planning grid. Select final colours from matched plates, not arbitrary dates.
2. A view-owned `Weather` instance owns stable uniforms for wetness and optional streak intensity, both in [0,1]. Overcast, Day and Evening use zero for both. Rain may have nonzero wetness with zero streaks. Derive light and fog from the active preset. Do not duplicate the existing night state. Share values by reference within one view, never through a global mutable singleton. Changing the choice updates the existing view through `setDaylight`. Bind the weather hook on first use and keep its cached inputs valid through all later switches. Switching back to Day or Evening must reproduce the dry image exactly.
3. Use [the one role registry and producer](campaign-ground-surfaces.md#producer-interface). The board and horizon use the role grids. Live streets, bridge decks, paving meshes and roof faces use explicit geometry roles. Keep a dry fallback for missing or stale inputs. Do not sample land through a bridge, infer a roof from colour, or use a building's underlying lot as its material. Do not introduce a second ground painter.
4. On a wet receiver, reduce dry diffuse brightness modestly and adjust roughness or a bounded view-dependent sky term according to the role. Start with wet roads more reflective than concrete and roofs, matte darker earth and leaves, and undisturbed 7B water. Preserve curb and crossing paint, construction signals and Planning ink. No mirror-like sheets, reflection camera, new point lights, screen-space reflections, shadows on rain, or texture readback. Avoid making the sky term appear to emit light. Measure from the fixed orthographic camera. If a wet cue disappears at that angle, adjust the material response before adding motion.
5. Keep derivative and implicit texture operations outside divergent branches. Retain the dry architecture shader's continuous coordinates, stable C2 wall averages and glass roles. The wet hook affects eligible base materials only. Preserve emissive terms, overlays and window/pool uniforms. A material with no bound roles remains safe. No program per building, role, intensity or rain phase. Record actual variant count and first-switch compile time.
6. The weather consumer owns the two optional role textures, texture binding, invalidation and disposal. Day, Overcast and Evening must work with the consumer absent. Do not allocate role textures on a fresh dry view. The first Rain request can prepare missing coverage once, without repainting colour, rebuilding the city or dirtying shadows. Reuse the matching generation. Return from a wet pan to a previously used slot without sampling stale data. A failed optional effect falls back to static wet, dry overcast, or Day in that order as resources allow. Preserve existing WebGL recovery for a genuine renderer failure.

## Rain motion

Use one reusable camera-relative `LineSegments` buffer with deterministic local placement. Re-anchor and wrap against the orthographic footprint, cap density at wide zoom and avoid visible screen-edge resets. Keep lines short and low contrast. Use depth testing, no depth writes, and keep Planning ink, the inset and HUD clear. If motion obscures tools, suppress streaks in Planning while retaining the wet appearance. Never change hit testing.

Use the existing [view scheduler](../../../apps/slice-ui/src/campaign-three.ts) and [street clock](../../../apps/slice-ui/src/campaign-crowd.ts) instead of a second animation loop. A visible, active Rain view can request motion with no crowd or trains. Rain alone must never keep another view alive. Respect reduced motion, hidden tabs, inactive 3D, the slow-device stop, disposal and context loss. Resume without replaying elapsed hidden time. Weather-only frames must not advance the simulation, rebuild geometry, refresh shadow maps, redraw the inset or upload surface grids. Static views request no extra frames once settled. The reduced-motion comparison path must be deterministic.

## Release checks

Keep Overcast independently selectable. Retain Rain in Settings only if the wet look is useful with motion off, the shared roles have passed the seam and vehicle-deck checks, and supported backends have been measured. If streaks fail their cost or accessibility checks, keep static Rain. If wet materials fail, keep Rain in the runner only. Preserve all [existing performance gates](campaign-3d.md#1-fixed-views-and-performance). See [the test sequence](campaign-b3a-weather-plan.md) for the conditions to record.
