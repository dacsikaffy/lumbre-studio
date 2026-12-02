/** Preview of Episode #2 "Four quiet tests" before the narration exists (placeholder word timings). */
import React from 'react';
import {emphasize, previewWords} from '../captions';
import {BEATS, HEADLINE, HOOK_WORDS, MARKERS, MARKERS_END} from '../videos/four-quiet-tests.beats';
import {SCRIPT} from '../videos/four-quiet-tests.script';
import {HSVideo, markerSpans, shotsFromBeats} from '../video';

const WORDS = emphasize(previewWords(SCRIPT.replace(/\s+/g, ' ').trim(), 0.05, 2.45), SCRIPT);
const END = WORDS[WORDS.length - 1].end;
export const FOUR_PREVIEW_FRAMES = Math.ceil((END + 2.2) * 60);
const SHOTS = shotsFromBeats(WORDS, BEATS, FOUR_PREVIEW_FRAMES);
const SPANS = markerSpans(WORDS, MARKERS, 60, MARKERS_END);

export const FourTestsPreview: React.FC = () => (
  <HSVideo shots={SHOTS} words={WORDS} captionOpts={{hook: HOOK_WORDS, headline: HEADLINE}} markers={SPANS} signatureAt={Math.round((END + 0.5) * 60)} />
);
