import { describe, expect, it } from 'vitest';
import { DIAL_TEETH } from '@/lib/crypto/secret-machine';
import { dialAngle, gearAngle, gearPath, layout, lifted, MODULE, pitchRadius } from './gearGeometry';

describe('gear geometry', () => {
  it('turns the gear exactly once per gear-worth of teeth, against the dial', () => {
    expect(gearAngle(17 * 5, 17) - gearAngle(0, 17)).toBeCloseTo(-360 * 5);
    expect(dialAngle(DIAL_TEETH)).toBeCloseTo(360);
  });

  it('draws four corners per tooth', () => {
    expect(gearPath(11).split('L')).toHaveLength(44);
  });

  it('keeps every gear size inside the view', () => {
    for (let teeth = 6; teeth < DIAL_TEETH; teeth++) {
      const { dial, gear, width, height } = layout(teeth);
      const [lx, ly] = lifted(1);
      const raised = [gear[0] + lx, gear[1] + ly];
      for (const [[x, y], size] of [[dial, DIAL_TEETH], [gear, teeth], [raised, teeth]] as const) {
        const outer = pitchRadius(size) + 0.85 * MODULE;
        expect(Math.min(x, y) - outer).toBeGreaterThanOrEqual(0);
        expect(x + outer).toBeLessThanOrEqual(width);
        expect(y + outer).toBeLessThanOrEqual(height);
      }
    }
  });
});
