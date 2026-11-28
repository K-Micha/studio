import motionData from './touch.motion.json';

export type PathKey =
    | 'trailIn'
    | 'trailOut'
    | 'snakeOut'
    | 'snakeCap'
    | 'snakeS'
    | 'shaft'
    | 'head';

export const CONFIG = motionData.curves;
export const TIMING = motionData.timing;
export const DURATION = motionData.duration;

export const LABELS: Record<string, string> = motionData.labels;

export const PATH_KEYS: PathKey[] = [
    'trailIn',
    'trailOut',
    'snakeOut',
    'snakeCap',
    'snakeS',
    'shaft',
    'head'
];
