/** Preview of "Priced to refuse" before the narration exists: the real shot plan on placeholder word timings. */
import React from 'react';
import {previewWords} from '../captions';
import {BEATS} from '../videos/priced-to-refuse.beats';
import {HSVideo, shotsFromBeats} from '../video';
import {SCRIPT} from '../videos/priced-to-refuse.script';

const text = SCRIPT.replace(/\s+/g, ' ').trim();
export const PREVIEW_WORDS = previewWords(text, 0.05, 2.35);
export const PRICED_PREVIEW_FRAMES = Math.ceil((PREVIEW_WORDS[PREVIEW_WORDS.length - 1].end + 0.35) * 60);
const SHOTS = shotsFromBeats(PREVIEW_WORDS, BEATS, PRICED_PREVIEW_FRAMES);

export const PricedPreview: React.FC = () => <HSVideo shots={SHOTS} words={PREVIEW_WORDS} />;
