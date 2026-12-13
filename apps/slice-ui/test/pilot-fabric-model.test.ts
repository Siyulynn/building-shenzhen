import { InstancedMesh, Matrix4, Vector3 } from 'three';
import { expect, it } from 'vitest';
import type { FabricPlot } from '../src/pilot/fabric.js';
import { fabricModel } from '../src/pilot/fabric-three.js';

it('keeps even overhangs and frontage inside the reserved plan envelope', () => {
  const pose = new Matrix4(), vertex = new Vector3();
  for (const roof of ['gable', 'terrace', 'monitor', 'lean'] as const) {
    for (const stage of ['yard', 'frame', 'settled', 'extended'] as const) {
      for (const [width, depth] of [[8, 10], [30, 12], [12, 26]] as const) {
        const plot: FabricPlot = {
          id: `${roof}:${width}`, centre: [39041, 37215], yaw: 1.09, width, depth,
          height: 6, roof, palette: 2, stage,
        };
        const group = fabricModel([plot]);
        group.updateMatrixWorld();
        const local = new Matrix4().makeRotationY(plot.yaw)
          .multiply(new Matrix4().makeTranslation(-plot.centre[0], 0, -plot.centre[1]));
        let extent = 0;
        group.traverse(batch => {
          if (!(batch instanceof InstancedMesh)) return;
          const vertices = batch.geometry.getAttribute('position');
          for (let i = 0; i < batch.count; i++) {
            batch.getMatrixAt(i, pose);
            pose.premultiply(batch.matrixWorld).premultiply(local);
            for (let j = 0; j < vertices.count; j++) {
              vertex.fromBufferAttribute(vertices, j).applyMatrix4(pose);
              extent = Math.max(extent, Math.abs(vertex.x) - width / 2, Math.abs(vertex.z) - depth / 2);
            }
          }
        });
        expect(group.children.length).toBeGreaterThan(0);
        // Instance translations at this world origin are stored as float32.
        expect(extent, `${plot.id} ${stage}`).toBeLessThan(0.005);
      }
    }
  }
});
