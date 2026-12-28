# B3A · Overcast and rain

**Design for parallel development.** See the [implementation plan](campaign-b3a-weather-plan.md) and [shared ground surfaces](campaign-ground-surfaces.md). This extends [daylight](campaign-daylight.md), [water](campaign-water.md) and [Evening](campaign-3d-phase-b.md#b4a--readable-night). The game still ships Day and Evening. Overcast and Rain start as comparison presets.

## Experience

The same district should feel different before the first streak moves. Overcast leaves the city dry under softer light, with a cooler sky and less contrast between sunlit and shaded walls. Rain adds humid distance, visibly wet paved streets and darkened soil. Keep roof lines, signs, the riverbank and active construction readable. Preserve the distinctions C1 and C2 create at playing distance. Compare both new settings with the ordinary view at actual size.

This is an optional, remembered view of the live 3D campaign. No calendar, forecast, historical weather claim, flood, disaster, traffic, production or movement effects. No save migration, simulation RNG, 2D map changes, atlas dependency or new tutorial gate. Moving clouds, lightning, seasonal water levels, animated reflections, night rain and headlights stay outside B3A.

## One choice in Settings

Use the existing Settings → View / 景观 control in both menus. Show one selected button with keyboard focus and a programmatic pressed state. Wrap into two rows on narrow layouts without hiding text or changing order. Do not require the scene to be open when choosing. Keep the same preference across languages and UI themes.

| Stored value | English | 简体中文 | Renderer preset | Appearance |
|---|---|---|---|---|
| `day` | Day | 白天 | `golden-afternoon` | Existing default, no effect |
| `evening` | Evening | 傍晚 | `evening` | Existing night lighting, dry |
| `overcast` | Overcast | 阴天 | `overcast` | Diffuse daylight, haze, dry |
| `rain` | Rain | 雨天 | `rain` | Overcast light, wet materials and optional streaks |

Proposed help copy once promoted is “Changes only the 3D view. Weather has no effect on the city.” / “只改变三维景观。天气不影响城市运行。” Use one language at a time. A motion-reduced user gets the same Rain choice with static wet surfaces and no moving streaks. Make this clear in the setting help when applicable.

Keep `sz.slice-ui.time-of-day`, existing `day` and `evening` values, and a safe Day fallback for unknown or unreadable values. A blocked write keeps the session choice. Preserve the development-only presets. Only the four rows above can be persisted. Leave `ambientMode = 'none'`. No combinations with an independent time slider. Settings changes preserve camera, scene, selection, pending orders, draft and presentation.

## Renderer contract

1. Extend the existing `DaylightPresetId` and preset table with two named static palettes. Keep the 7A sun direction, shadow camera and shadow cache. Adjust hemisphere balance, sunlight intensity, background and the current span-relative fog planes. Start with the same sun geometry and unchanged exposure. Do not wash out distant land or obscure the planning grid. Select final colours from matched plates, not arbitrary dates.
2. Proposed renderer-local `WeatherState` per live view owns stable uniforms for wetness and optional streak intensity, both in [0,1]. Overcast, Day and Evening use zero for both. Rain may have nonzero wetness with zero streaks. Derive light and fog from the active preset. Do not duplicate the existing night state. Share values by reference within one view, never through a global mutable singleton. Changing the choice updates the existing view through `setDaylight`. Bind the weather hook on first use and keep its cached inputs valid through all later switches. Switching back to Day or Evening must reproduce the dry image exactly.
3. Use [the one role registry and producer](campaign-ground-surfaces.md#producer-interface). The board and horizon use the role grids. Live streets, bridge decks, paving meshes and roof faces use explicit geometry roles. Keep a dry fallback for missing or stale inputs. Do not sample land through a bridge, infer a roof from colour, or use a building's underlying lot as its material. Do not introduce a second ground painter.
4. On a wet receiver, reduce dry diffuse brightness modestly and adjust roughness or a bounded view-dependent sky term according to the role. Start with wet roads more reflective than concrete and roofs, matte darker earth and leaves, and undisturbed 7B water. Preserve curb and crossing paint, construction signals and Planning ink. No mirror-like sheets, reflection camera, new point lights, screen-space reflections, shadows on rain, or texture readback. Avoid making the sky term appear to emit light. Measure from the fixed orthographic camera. If a wet cue disappears at that angle, adjust the material response before adding motion.
5. Keep derivative and implicit texture operations outside divergent branches. Retain the dry architecture shader's continuous coordinates, stable C2 wall averages and glass roles. The wet hook affects eligible base materials only. Preserve emissive terms, overlays and window/pool uniforms. A material with no bound roles remains safe. No program per building, role, intensity or rain phase. Record actual variant count and first-switch compile time.
6. The weather consumer owns the two optional role textures, texture binding, invalidation and disposal. Day, Overcast and Evening must work with the consumer absent. Do not allocate role textures on a fresh dry view. The first Rain request can prepare missing coverage once, without repainting colour, rebuilding the city or dirtying shadows. Reuse the matching generation. Return from a wet pan to a previously used slot without sampling stale data. A failed optional effect falls back to static wet, dry overcast, or Day in that order as resources allow. Preserve existing WebGL recovery for a genuine renderer failure.

## Rain motion

Use one reusable camera-relative `LineSegments` buffer with deterministic local placement. Re-anchor and wrap against the orthographic footprint, cap density at wide zoom and avoid visible screen-edge resets. Keep lines short and low contrast. Use depth testing, no depth writes, and keep Planning ink, the inset and HUD clear. If motion obscures tools, suppress streaks in Planning while retaining the wet appearance. Never change hit testing.

Use the existing [view scheduler](../../../apps/slice-ui/src/campaign-three.ts) and [street clock](../../../apps/slice-ui/src/campaign-crowd.ts) instead of a second animation loop. A visible, active Rain view can request motion with no crowd or trains. Rain alone must never keep another view alive. Respect reduced motion, hidden tabs, inactive 3D, the slow-device stop, disposal and context loss. Resume without replaying elapsed hidden time. Weather-only frames must not advance the simulation, rebuild geometry, refresh shadow maps, redraw the inset or upload surface grids. Static views request no extra frames once settled. The reduced-motion comparison path must be deterministic.

## Release decision

Promote Overcast independently if it remains legible. Promote Rain only if the wet look is useful with motion off, the shared roles have passed the seam and vehicle-deck checks, and supported backends have been measured. If streaks fail their cost or accessibility checks, keep static Rain. If wet materials fail, keep Rain in the runner only. Preserve all [existing performance gates](campaign-3d.md#1-fixed-views-and-performance). See [the test sequence](campaign-b3a-weather-plan.md) for the conditions to record.
