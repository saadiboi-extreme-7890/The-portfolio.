import { useEffect, useState } from 'react';
import { onEyeWake } from '../lib/eyeSignal';

/** True once the Cybernetic Eye has begun opening (or the fallback fired). */
export default function useEyeAwake() {
  const [awake, setAwake] = useState(false);
  useEffect(() => onEyeWake(() => setAwake(true)), []);
  return awake;
}

/** Hero/UI entrance trails the eye awakening by this much (seconds). */
export const UI_STAGGER = 0.45;
