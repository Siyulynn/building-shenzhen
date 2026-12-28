import type { Pair } from '@sz/spatial'

export enum SurfaceRole {
  Unknown = 0, Water = 1, Road = 2, Paving = 3,
  Earth = 4, Vegetation = 5, Flooded = 6, Roof = 7,
}

export const SURFACE_ROLES: readonly SurfaceRole[] = Object.values(SurfaceRole)
  .filter((id): id is SurfaceRole => typeof id === 'number')
export const SURFACE_GLSL = SURFACE_ROLES.map(id =>
  'const float SZ_SURFACE_' + SurfaceRole[id].toUpperCase() + ' = ' + id + '.0;'
).join('\n')

export interface SurfaceGrid {
  readonly left: number
  readonly top: number
  readonly width: number
  readonly height: number
  readonly metresPerTexel: 4
  readonly data: Uint8Array
}

export interface SurfaceWriter {
  polygon(role: SurfaceRole, ring: readonly Pair[]): void
  stroke(role: SurfaceRole, points: readonly Pair[], widthM: number, cap: 'round' | 'butt'): void
  run(role: SurfaceRole, row: number, begin: number, end: number): void
}

const step = 4

export function createSurfaceGrid(left: number, top: number, widthM: number, heightM: number): SurfaceGrid {
  const width = widthM / step, height = heightM / step
  if (!Number.isFinite(left) || !Number.isFinite(top) || !Number.isInteger(width) ||
      !Number.isInteger(height) || width <= 0 || height <= 0) {
    throw new RangeError('Expected a finite origin and positive 4 m multiples for surface dimensions')
  }
  return { left, top, width, height, metresPerTexel: step, data: new Uint8Array(width * height) }
}

export function sampleSurface(grid: SurfaceGrid, x: number, z: number): SurfaceRole {
  const col = Math.floor((x - grid.left) / step), row = Math.floor((z - grid.top) / step)
  if (col < 0 || row < 0 || col >= grid.width || row >= grid.height) return SurfaceRole.Unknown
  const id = grid.data[row * grid.width + col]
  return id !== undefined && SurfaceRole[id] !== undefined ? id : SurfaceRole.Unknown
}

export function surfaceWriter(grid: SurfaceGrid): SurfaceWriter {
  const { left, top, width, height, data } = grid
  // First centre at or beyond a boundary. Using this at both ends gives [min, max).
  const column = (x: number) => Math.ceil((x - left) / step - 0.5)
  const line = (z: number) => Math.ceil((z - top) / step - 0.5)
  const centreZ = (row: number) => top + (row + 0.5) * step
  function run(role: SurfaceRole, row: number, begin: number, end: number): void {
    if (row < 0 || row >= height || !Number.isInteger(row)) return
    const start = Math.max(0, begin), stop = Math.min(width, end)
    if (start < stop) data.fill(role, row * width + start, row * width + stop)
  }

  const crossings: number[] = []
  function polygon(role: SurfaceRole, ring: readonly Pair[]): void {
    if (ring.length < 3) return
    let low = Infinity, high = -Infinity
    for (const [, z] of ring) {
      low = Math.min(low, z)
      high = Math.max(high, z)
    }
    const end = Math.min(height, line(high))
    for (let row = Math.max(0, line(low)); row < end; row++) {
      const z = centreZ(row)
      crossings.length = 0
      let prev = ring[ring.length - 1]!
      for (const next of ring) {
        const a = prev[1] < next[1] ? prev : next
        const b = a === prev ? next : prev
        if (a[1] <= z && z < b[1]) {
          crossings.push(a[0] + (z - a[1]) * (b[0] - a[0]) / (b[1] - a[1]))
        }
        prev = next
      }
      crossings.sort((a, b) => a - b)
      for (let i = 1; i < crossings.length; i += 2) {
        run(role, row, column(crossings[i - 1]!), column(crossings[i]!))
      }
    }
  }

  function disk(role: SurfaceRole, [x, z]: Pair, radius: number): void {
    const end = Math.min(height, line(z + radius))
    for (let row = Math.max(0, line(z - radius)); row < end; row++) {
      const dz = centreZ(row) - z
      const dx = Math.sqrt(Math.max(0, radius * radius - dz * dz))
      run(role, row, column(x - dx), column(x + dx))
    }
  }

  function stroke(role: SurfaceRole, points: readonly Pair[], widthM: number, cap: 'round' | 'butt'): void {
    if (points.length < 2 || !(widthM > 0) || !Number.isFinite(widthM)) return
    const r = widthM / 2
    let a = points[0]!, started = false
    for (let i = 1; i < points.length; i++) {
      const b = points[i]!
      const dx = b[0] - a[0], dz = b[1] - a[1], length = Math.hypot(dx, dz)
      if (!length) continue
      if (started || cap === 'round') disk(role, a, r)
      const nx = -dz / length * r, nz = dx / length * r
      polygon(role, [
        [a[0] + nx, a[1] + nz], [b[0] + nx, b[1] + nz],
        [b[0] - nx, b[1] - nz], [a[0] - nx, a[1] - nz],
      ])
      started = true
      a = b
    }
    if (started && cap === 'round') disk(role, a, r)
  }
  return { run, polygon, stroke }
}

// Synthetic inputs for testing consumers before full producer coverage.
export function surfaceRoleStrip(): SurfaceGrid {
  const grid = createSurfaceGrid(0, 0, SURFACE_ROLES.length * step, step)
  grid.data.set(SURFACE_ROLES)
  return grid
}

/** Start with Vegetation. The raised Road at z=56 belongs to geometry. */
export function paintSurfaceSeam(writer: SurfaceWriter): void {
  writer.polygon(SurfaceRole.Earth, [[730, 30], [770, 30], [770, 70], [730, 70]])
  writer.stroke(SurfaceRole.Paving, [[738, 48], [762, 48]], 5, 'butt')
  writer.polygon(SurfaceRole.Water, [[766, 30], [778, 30], [778, 70], [766, 70]])
}
