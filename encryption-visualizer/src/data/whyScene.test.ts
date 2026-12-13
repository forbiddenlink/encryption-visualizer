import { describe, expect, it } from 'vitest';
import { ROUTES } from '@/router/routes';
import { lessons } from '@/data/lessonCatalog';
import { learningPaths } from '@/data/learningPaths';
import { LOCK_FAILURES, SCENE_LOCKS, SCENE_STEPS, locksThroughStep, removalAnnouncement, sceneState } from './whyScene';

const knownRoutes = new Set<string>(Object.values(ROUTES));

describe('Study 00 scene data', () => {
  it('has seven steps with unique ids and plain copy', () => {
    expect(SCENE_STEPS).toHaveLength(7);
    expect(new Set(SCENE_STEPS.map((s) => s.id)).size).toBe(7);
    for (const step of SCENE_STEPS) {
      const copy = [step.title, step.text, ...step.links.map((l) => l.label), ...(step.observer?.sees ?? []), ...(step.observer?.cannotSee ?? [])];
      for (const text of copy) expect(text).not.toMatch(/[–—]/);
      expect(step.nodes.length).toBeGreaterThan(0);
      expect(step.edges.length).toBeGreaterThan(0);
    }
  });

  it('links every step to a real route that is not the page itself', () => {
    for (const step of SCENE_STEPS) {
      expect(step.links.length, step.id).toBeGreaterThan(0);
      for (const link of step.links) {
        expect(knownRoutes.has(link.to), `${step.id} -> ${link.to}`).toBe(true);
        expect(link.to).not.toBe(ROUTES.WHY);
      }
    }
  });

  it('covers each mechanism lesson at least once', () => {
    const linked = new Set(SCENE_STEPS.flatMap((s) => s.links.map((l) => l.to)));
    for (const route of [ROUTES.TLS, ROUTES.DIFFIE_HELLMAN, ROUTES.AES, ROUTES.BLOCK_MODES, ROUTES.PASSWORD_HASHING, ROUTES.HASHING, ROUTES.SIGNATURES, ROUTES.ECC]) {
      expect(linked.has(route), route).toBe(true);
    }
  });

  it('adds each protection exactly once and the counter never decreases', () => {
    const added = SCENE_STEPS.flatMap((s) => s.locks);
    expect([...added].sort()).toEqual(SCENE_LOCKS.map((l) => l.id).sort());
    let previous = 0;
    SCENE_STEPS.forEach((_, index) => {
      const count = locksThroughStep(index).length;
      expect(count).toBeGreaterThanOrEqual(previous);
      previous = count;
    });
    expect(previous).toBe(SCENE_LOCKS.length);
    expect(locksThroughStep(0)).toHaveLength(0);
  });

  it('gives only the eavesdropper step both observer lists', () => {
    const withObserver = SCENE_STEPS.filter((s) => s.observer);
    expect(withObserver.map((s) => s.id)).toEqual(['eavesdropper']);
    expect(withObserver[0].observer!.sees.length).toBeGreaterThan(0);
    expect(withObserver[0].observer!.cannotSee.length).toBeGreaterThan(0);
  });

  it('stays out of the numbered lesson catalog', () => {
    expect(lessons.some((l) => `/${l.slug}` === ROUTES.WHY)).toBe(false);
  });

  it('puts the orientation stop on the beginner path without making it a graded module', () => {
    const beginner = learningPaths.find((p) => p.difficulty === 'beginner')!;
    expect(beginner.orientation?.to).toBe(ROUTES.WHY);
    expect(beginner.modules.some((m) => m.algorithmPage === ROUTES.WHY)).toBe(false);
  });
});

describe('Study 00 "what breaks" mapping', () => {
  it('gives every lock a plain consequence and a lesson that explains the fix', () => {
    for (const lock of SCENE_LOCKS) {
      const failure = LOCK_FAILURES[lock.id];
      expect(failure, lock.id).toBeDefined();
      expect(failure.headline.length).toBeGreaterThan(0);
      expect(failure.text.length).toBeGreaterThan(40);
      expect(failure.text).not.toMatch(/[–—]/);
      expect(failure.headline).not.toMatch(/[–—]/);
      expect(knownRoutes.has(failure.fix.to), `${lock.id} -> ${failure.fix.to}`).toBe(true);
      expect(failure.fix.to).not.toBe(ROUTES.WHY);
      expect(failure.fix.label).not.toMatch(/[–—]/);
      expect(removalAnnouncement(lock.id)).toContain(failure.text);
    }
  });

  it('shows plaintext early, a handshake in the middle and ciphertext once encryption is on', () => {
    expect(sceneState(0, []).wire).toBe('plain');
    expect(sceneState(1, []).wire).toBe('handshake');
    expect(sceneState(2, []).wire).toBe('cipher');
    expect(sceneState(6, []).wire).toBe('cipher');
    expect(sceneState(6, []).on).toHaveLength(5);
  });

  it('turns each removed lock into the matching failure', () => {
    expect(sceneState(6, ['key-exchange']).wire).toBe('plain');
    expect(sceneState(6, ['encrypted-data']).wire).toBe('plain');
    expect(sceneState(6, ['certificate']).wire).toBe('impostor');
    expect(sceneState(6, ['salted-hash']).passwordsLeak).toBe(true);
    expect(sceneState(6, ['salted-hash']).wire).toBe('cipher');
    expect(sceneState(6, ['signed-update']).updateTampered).toBe(true);
    expect(sceneState(6, []).passwordsLeak).toBe(false);
    expect(sceneState(6, []).updateTampered).toBe(false);
  });

  it('lets several locks be off at once and drops them from the count', () => {
    const state = sceneState(6, ['certificate', 'salted-hash']);
    expect(state.on).toEqual(['key-exchange', 'encrypted-data', 'signed-update']);
    expect(state.wire).toBe('impostor');
    expect(state.passwordsLeak).toBe(true);
  });

  it('ignores removals for locks that are not on yet', () => {
    expect(sceneState(0, ['certificate']).on).toEqual([]);
    expect(sceneState(0, ['certificate']).wire).toBe('plain');
  });
});
