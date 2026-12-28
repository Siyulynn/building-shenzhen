import { describe, expect, it } from 'vitest'
import {
  createSurfaceGrid, paintSurfaceSeam, sampleSurface, SURFACE_GLSL, SURFACE_ROLES,
  surfaceRoleStrip, SurfaceRole as R, surfaceWriter,
} from '../src/campaign-surfaces.js'

describe('surface registry and CPU coverage', () => {
  it('pins role bytes, GLSL constants and unsupported fallback', () => {
    const strip = surfaceRoleStrip()
    expect([R.Unknown, R.Water, R.Road, R.Paving, R.Earth, R.Vegetation, R.Flooded, R.Roof])
      .toEqual([0, 1, 2, 3, 4, 5, 6, 7])
    expect([...strip.data]).toEqual(SURFACE_ROLES)
    for (const id of SURFACE_ROLES) {
      expect(sampleSurface(strip, id * 4 + 2, 2)).toBe(id)
      expect(SURFACE_GLSL).toContain('const float SZ_SURFACE_' + R[id].toUpperCase() + ' = ' + id + '.0;')
    }
    strip.data[1] = 255
    expect(sampleSurface(strip, 6, 2)).toBe(R.Unknown)
    expect(createSurfaceGrid(-50, -50, 2500, 2500).data.length).toBe(625 ** 2)
    expect(() => createSurfaceGrid(0, 0, 45, 100)).toThrow(RangeError)
  })

  it('clips local runs, increasing world z down rows with no wrap on any edge', () => {
    const g = createSurfaceGrid(-50, 50, 12, 8), w = surfaceWriter(g)
    w.run(R.Water, 0, -3, 1)
    w.run(R.Road, 0, 2, 7)
    w.run(R.Flooded, 1, -3, 1)
    w.run(R.Earth, 1, 2, 7)
    w.run(R.Paving, -1, 0, 6)
    w.run(R.Paving, 2, -3, 6)
    expect([...g.data]).toEqual([1, 0, 2, 6, 0, 4])
    expect(sampleSurface(g, -50, 50)).toBe(R.Water)
    expect(sampleSurface(g, -39, 50)).toBe(R.Road)
    expect(sampleSurface(g, -50, 54)).toBe(R.Flooded)
    expect(sampleSurface(g, -39, 57)).toBe(R.Earth)
    expect(sampleSurface(g, -38, 50)).toBe(R.Unknown)
    expect(sampleSurface(g, -51, 54)).toBe(R.Unknown)
    expect(sampleSurface(g, -50, 58)).toBe(R.Unknown)
  })

  it('paints clipped concave spans with half-open ties and later fill over water', () => {
    const g = createSurfaceGrid(0, 0, 16, 12), w = surfaceWriter(g)
    g.data.fill(R.Water)
    w.polygon(R.Earth, [[-20, 2], [14, 2], [14, 10], [10, 10], [10, 6], [6, 6], [6, 10], [-20, 10]])
    expect([...g.data]).toEqual([4, 4, 4, 1, 4, 1, 4, 1, 1, 1, 1, 1])
    w.polygon(R.Flooded, [[2, 2], [2, 6], [10, 6], [10, 2]])
    expect([...g.data]).toEqual([6, 6, 4, 1, 4, 1, 4, 1, 1, 1, 1, 1])
  })

  it('leaves empty and degenerate primitives dry', () => {
    const g = createSurfaceGrid(0, 0, 20, 20), w = surfaceWriter(g)
    w.polygon(R.Road, [])
    w.polygon(R.Road, [[0, 0], [10, 10], [20, 20]])
    w.stroke(R.Road, [[2, 2], [10, 2]], 0, 'round')
    w.stroke(R.Road, [[2, 2], [2, 2]], 10, 'round')
    w.stroke(R.Road, [], 10, 'round')
    expect(g.data.every(role => role === R.Unknown)).toBe(true)
  })

  it('keeps rotated paths, shoulders and crossing hard surfaces distinct', () => {
    const g = createSurfaceGrid(0, 0, 20, 20), w = surfaceWriter(g)
    w.stroke(R.Paving, [[-1, -1], [21, 21]], 8, 'butt')
    w.stroke(R.Road, [[-1, -1], [21, 21]], 4, 'butt')
    expect(sampleSurface(g, 6, 6)).toBe(R.Road)
    expect(sampleSurface(g, 6, 10)).toBe(R.Paving)
    expect(sampleSurface(g, 6, 14)).toBe(R.Unknown)
    w.stroke(R.Paving, [[6, 10], [14, 10]], 10, 'butt')
    expect(sampleSurface(g, 10, 10)).toBe(R.Paving)
    expect(sampleSurface(g, 2, 10)).toBe(R.Unknown)
    w.stroke(R.Paving, [[6, 10], [14, 10]], 10, 'round')
    expect(sampleSurface(g, 2, 10)).toBe(R.Paving)
    w.stroke(R.Earth, [[2, 10], [10, 10], [10, 18]], 12, 'butt')
    expect(sampleSurface(g, 14, 6)).toBe(R.Earth)
  })

  it('allows a 3.5 m link to miss centres without inflating its width', () => {
    const g = createSurfaceGrid(0, 0, 12, 8), w = surfaceWriter(g)
    w.stroke(R.Paving, [[0, 4], [12, 4]], 3.5, 'butt')
    expect([...g.data]).toEqual([0, 0, 0, 0, 0, 0])
    w.stroke(R.Paving, [[0, 2], [12, 2]], 3.5, 'butt')
    expect([...g.data]).toEqual([3, 3, 3, 0, 0, 0])
  })

  it('replays a seam into independently clipped, reused slots and preserves water under a deck', () => {
    const whole = createSurfaceGrid(-50, -50, 1600, 800)
    whole.data.fill(R.Vegetation)
    paintSurfaceSeam(surfaceWriter(whole))
    for (const [x, z, role] of [
      [728, 48, R.Vegetation], [744, 40, R.Earth], [748, 48, R.Paving],
      [752, 48, R.Paving], [768, 40, R.Water], [768, 56, R.Water],
    ] as const) expect(sampleSurface(whole, x, z)).toBe(role)

    for (const tile of [0, 1]) {
      const old = createSurfaceGrid(-50 + (tile - 11) * 800, -50, 800, 800)
      surfaceWriter(old).stroke(R.Road, [[old.left, 48], [old.left + 800, 48]], 5, 'butt')
      const clip = { ...old, left: -50 + tile * 800 }
      const matches = () => clip.data.every((id, i) =>
        id === whole.data[Math.floor(i / 200) * 400 + tile * 200 + i % 200])
      expect(matches()).toBe(false)
      clip.data.fill(R.Vegetation)
      paintSurfaceSeam(surfaceWriter(clip))
      expect(matches()).toBe(true)
      if (tile === 1) {
        surfaceWriter(clip).stroke(R.Road, [[754, 56], [790, 56]], 8, 'butt')
        expect(sampleSurface(clip, 768, 56)).toBe(R.Road)
        expect(sampleSurface(clip, 768, 40)).toBe(R.Water)
        expect(sampleSurface(whole, 768, 56)).toBe(R.Water)
      }
    }
  })
})
