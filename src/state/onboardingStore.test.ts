
import { useOnboardingStore } from './onboardingStore';

beforeEach(() => {
  useOnboardingStore.getState().reset();
});

describe('useOnboardingStore', () => {
  describe('initial state', () => {
    it('has empty intentions array', () => {
      expect(useOnboardingStore.getState().intentions).toEqual([]);
    });

    it('has intentionsTouched false', () => {
      expect(useOnboardingStore.getState().intentionsTouched).toBe(false);
    });

    it('has null rhythm', () => {
      expect(useOnboardingStore.getState().rhythm).toBeNull();
    });
  });

  describe('setIntentions', () => {
    it('sets intentions and marks touched', () => {
      useOnboardingStore.getState().setIntentions(['presence', 'clarity']);
      const state = useOnboardingStore.getState();
      expect(state.intentions).toEqual(['presence', 'clarity']);
      expect(state.intentionsTouched).toBe(true);
    });

    it('sets empty array and still marks touched', () => {
      useOnboardingStore.getState().setIntentions([]);
      const state = useOnboardingStore.getState();
      expect(state.intentions).toEqual([]);
      expect(state.intentionsTouched).toBe(true);
    });

    it('sets single intention', () => {
      useOnboardingStore.getState().setIntentions(['grounding']);
      expect(useOnboardingStore.getState().intentions).toEqual(['grounding']);
    });

    it('replaces previous intentions', () => {
      useOnboardingStore.getState().setIntentions(['a', 'b']);
      useOnboardingStore.getState().setIntentions(['c']);
      expect(useOnboardingStore.getState().intentions).toEqual(['c']);
    });
  });

  describe('setRhythm', () => {
    it('sets rhythm', () => {
      const rhythm = { timeOfDay: 'morning', reminderTime: '08:00', minutes: 10 };
      useOnboardingStore.getState().setRhythm(rhythm);
      expect(useOnboardingStore.getState().rhythm).toEqual(rhythm);
    });

    it('replaces previous rhythm', () => {
      useOnboardingStore.getState().setRhythm({ timeOfDay: 'morning', reminderTime: '08:00', minutes: 10 });
      useOnboardingStore.getState().setRhythm({ timeOfDay: 'evening', reminderTime: '20:00', minutes: 15 });
      expect(useOnboardingStore.getState().rhythm?.timeOfDay).toBe('evening');
    });

    it('rhythm can have zero minutes', () => {
      const rhythm = { timeOfDay: 'anytime', reminderTime: '', minutes: 0 };
      useOnboardingStore.getState().setRhythm(rhythm);
      expect(useOnboardingStore.getState().rhythm?.minutes).toBe(0);
    });
  });

  describe('reset', () => {
    it('clears all state back to initial', () => {
      useOnboardingStore.getState().setIntentions(['test']);
      useOnboardingStore.getState().setRhythm({ timeOfDay: 'morning', reminderTime: '08:00', minutes: 10 });
      useOnboardingStore.getState().reset();

      const state = useOnboardingStore.getState();
      expect(state.intentions).toEqual([]);
      expect(state.intentionsTouched).toBe(false);
      expect(state.rhythm).toBeNull();
    });

    it('is idempotent', () => {
      useOnboardingStore.getState().reset();
      useOnboardingStore.getState().reset();
      expect(useOnboardingStore.getState().intentions).toEqual([]);
    });
  });

  describe('intentionsTouched flag', () => {
    it('starts false', () => {
      expect(useOnboardingStore.getState().intentionsTouched).toBe(false);
    });

    it('becomes true after any setIntentions call', () => {
      useOnboardingStore.getState().setIntentions([]);
      expect(useOnboardingStore.getState().intentionsTouched).toBe(true);
    });

    it('stays true after multiple setIntentions calls', () => {
      useOnboardingStore.getState().setIntentions(['a']);
      useOnboardingStore.getState().setIntentions(['b']);
      expect(useOnboardingStore.getState().intentionsTouched).toBe(true);
    });

    it('resets to false after reset', () => {
      useOnboardingStore.getState().setIntentions(['a']);
      useOnboardingStore.getState().reset();
      expect(useOnboardingStore.getState().intentionsTouched).toBe(false);
    });
  });
});
