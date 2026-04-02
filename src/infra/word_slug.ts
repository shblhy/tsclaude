/**
 * 第1层：基础设施层 - 随机词组生成器
 *
 * 对应 Claude Code 的 src/utils/words.ts
 *
 * 核心职责：
 * - 生成可读的随机标识符（如 "graceful-brewing-phoenix"）
 * - 使用加密安全的随机数
 * - 用于 plan ID、session ID 等场景
 */

import { randomBytes } from 'crypto';

/** 形容词列表 */
export const ADJECTIVES = [
  'abundant', 'ancient', 'bright', 'calm', 'cheerful',
  'clever', 'cozy', 'curious', 'dapper', 'dazzling',
  'deep', 'delightful', 'eager', 'elegant', 'enchanted',
  'fancy', 'fluffy', 'gentle', 'gleaming', 'golden',
  'graceful', 'happy', 'hidden', 'humble', 'jolly',
  'joyful', 'keen', 'kind', 'lively', 'lovely',
  'lucky', 'luminous', 'magical', 'majestic', 'mellow',
  'merry', 'mighty', 'misty', 'noble', 'peaceful',
  'playful', 'polished', 'precious', 'proud', 'quiet',
  'quirky', 'radiant', 'rosy', 'serene', 'shiny',
  'silly', 'sleepy', 'smooth', 'snazzy', 'snug',
  'soft', 'sparkling', 'spicy', 'splendid', 'sprightly',
  'starry', 'steady', 'sunny', 'swift', 'tender',
  'tidy', 'toasty', 'tranquil', 'valiant', 'vast',
  'velvet', 'vivid', 'warm', 'whimsical', 'wild',
  'wise', 'witty', 'wondrous', 'zany', 'zesty',
  // 编程概念
  'abstract', 'adaptive', 'agile', 'async', 'atomic',
  'cached', 'compiled', 'concurrent', 'dynamic', 'functional',
  'generic', 'hashed', 'immutable', 'iterative', 'lazy',
  'linear', 'logical', 'modular', 'optimized', 'parallel',
  'pure', 'reactive', 'recursive', 'resilient', 'robust',
  'scalable', 'sequential', 'stateless', 'streamed', 'typed',
] as const;

/** 动词列表（进行时） */
export const VERBS = [
  'baking', 'beaming', 'bouncing', 'brewing', 'bubbling',
  'chasing', 'conjuring', 'cooking', 'crafting', 'crunching',
  'dancing', 'dazzling', 'discovering', 'doodling', 'dreaming',
  'drifting', 'enchanting', 'exploring', 'finding', 'floating',
  'fluttering', 'foraging', 'forging', 'frolicking', 'gathering',
  'giggling', 'gliding', 'growing', 'hatching', 'hopping',
  'hugging', 'humming', 'imagining', 'inventing', 'juggling',
  'jumping', 'kindling', 'knitting', 'launching', 'leaping',
  'mapping', 'meandering', 'mixing', 'munching', 'napping',
  'nibbling', 'noodling', 'orbiting', 'painting', 'plotting',
  'pondering', 'popping', 'prancing', 'purring', 'puzzling',
  'questing', 'riding', 'roaming', 'rolling', 'seeking',
  'singing', 'skipping', 'snacking', 'soaring', 'sparking',
  'spinning', 'splashing', 'sprouting', 'stargazing', 'stirring',
  'strolling', 'swimming', 'tickling', 'tinkering', 'toasting',
  'tumbling', 'twirling', 'wandering', 'watching', 'weaving',
  'whistling', 'wiggling', 'wishing', 'wobbling', 'zooming',
] as const;

/** 名词列表 */
export const NOUNS = [
  // 自然/宇宙
  'aurora', 'blossom', 'breeze', 'brook', 'canyon',
  'cascade', 'cloud', 'comet', 'coral', 'cosmos',
  'crystal', 'dawn', 'dewdrop', 'eclipse', 'ember',
  'feather', 'fern', 'firefly', 'flame', 'forest',
  'frost', 'galaxy', 'garden', 'glacier', 'grove',
  'harbor', 'horizon', 'island', 'lagoon', 'lake',
  'meadow', 'meteor', 'moon', 'mountain', 'nebula',
  'nova', 'ocean', 'orbit', 'petal', 'planet',
  'rainbow', 'river', 'sky', 'snowflake', 'spark',
  'star', 'stardust', 'storm', 'stream', 'summit',
  'sunrise', 'sunset', 'thunder', 'tide', 'twilight',
  'valley', 'volcano', 'waterfall', 'wave', 'wind',
  // 可爱动物
  'alpaca', 'badger', 'bear', 'bunny', 'cat',
  'dolphin', 'dragon', 'eagle', 'falcon', 'fox',
  'hedgehog', 'kitten', 'koala', 'llama', 'narwhal',
  'octopus', 'otter', 'owl', 'panda', 'penguin',
  'phoenix', 'puppy', 'quokka', 'rabbit', 'raccoon',
  'seahorse', 'sloth', 'squirrel', 'turtle', 'unicorn',
  'whale', 'wolf',
  // 有趣物品
  'anchor', 'beacon', 'candle', 'castle', 'clock',
  'cookie', 'crown', 'cupcake', 'donut', 'fountain',
  'gem', 'globe', 'hammock', 'key', 'kite',
  'lantern', 'lighthouse', 'locket', 'melody', 'muffin',
  'origami', 'pancake', 'pearl', 'pixel', 'pretzel',
  'prism', 'puzzle', 'quill', 'riddle', 'rocket',
  'scroll', 'sparkle', 'teacup', 'token', 'treasure',
  'trinket', 'waffle', 'wand', 'whisper', 'widget',
] as const;

/**
 * 生成加密安全的随机整数 [0, max)
 */
function randomInt(max: number): number {
  const bytes = randomBytes(4);
  const value = bytes.readUInt32BE(0);
  return value % max;
}

/**
 * 从数组中随机选择一个元素
 */
function pickRandom<T>(array: readonly T[]): T {
  return array[randomInt(array.length)]!;
}

/**
 * 生成 "形容词-动词-名词" 格式的随机词组
 * 例如: "gleaming-brewing-phoenix", "cosmic-pondering-lighthouse"
 */
export function generateWordSlug(): string {
  return `${pickRandom(ADJECTIVES)}-${pickRandom(VERBS)}-${pickRandom(NOUNS)}`;
}

/**
 * 生成 "形容词-名词" 格式的短随机词组
 * 例如: "graceful-unicorn", "cosmic-lighthouse"
 */
export function generateShortWordSlug(): string {
  return `${pickRandom(ADJECTIVES)}-${pickRandom(NOUNS)}`;
}
