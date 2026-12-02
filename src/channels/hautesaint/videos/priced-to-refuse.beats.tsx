/**
 * "Priced to refuse": the shot plan, anchored to the script's words (guiones/hautesaint/priced-to-refuse.txt).
 * The same beats drive the preview (placeholder timings) and the real video (Whisper timings of the narration),
 * so the edit re-times itself to the delivery.
 */
import React from 'react';
import {SHOT_LIBRARY} from '../scenes/library';
import {BookShot, BoxShot, PriceCardShot, PriceTagShot} from '../scenes/Inserts';
import {DoorShutShot, FurnaceShot, VitrineShot, WaitingShot} from '../scenes/MoreShots';
import type {Beat} from '../video';

const L = SHOT_LIBRARY;
const DARK = {plate: 'paper' as const};
const darkFinish = {seed: 9, grain: 0.13, ink: 0.08};

export const BEATS: Beat[] = [
  // "That price isn't for you. That's the point." — the tag turns face-down on "That's"
  {at: 'That', make: (c) => {
    const turnAt = c.wordAt("That's");
    return {comp: () => <PriceTagShot turnAt={turnAt} />, finish: {seed: 6}};
  }},
  // "Refusing you is the most profitable thing a luxury house does." — the Gatekeeper's verdict at the counter
  {at: 'Refusing', make: () => ({comp: L.boutique.comp, from: 330, finish: L.boutique.finish})},
  // "In 1899, an economist called Thorstein Veblen noticed something strange."
  {at: 'In', make: () => ({comp: BookShot, caption: DARK, finish: darkFinish})},
  // "For certain goods, a higher price doesn't kill demand. It creates it. The price is the product."
  {at: 'For', make: () => ({comp: VitrineShot, finish: {seed: 6}})},
  // "So the great houses don't price to sell. They price to filter." — admitted: the hat tip and the nod
  {at: 'So', make: () => ({comp: L.corridor.comp, from: 520, finish: L.corridor.finish})},
  // "Since 2016, Chanel's classic flap bag has roughly doubled in price. Demand didn't fall. Sales rose."
  {at: 'Since', make: (c) => {
    const roll = c.wordAt('roughly');
    return {comp: () => <PriceCardShot rollAt={Math.max(10, roll - 20)} rollFrames={150} />, finish: {seed: 6}};
  }},
  // "And when stock doesn't sell… Burberry destroyed twenty-eight million pounds… rather than see them discounted."
  {at: 'And', make: () => ({comp: FurnaceShot, caption: DARK, finish: darkFinish, in: {kind: 'pillar'}})},
  // "Because a sale doesn't just lower the price. It lets the wrong people in." — the door shuts
  {at: 'Because', make: () => ({comp: DoorShutShot, finish: {seed: 5}})},
  // "Now, the part they never say out loud." — the re-hook: dusk, he looks back
  {at: 'Now', make: () => ({comp: L.quai.comp, from: 380, finish: L.quai.finish, in: {kind: 'blinds'}})},
  // "The customer they want most isn't the one who can afford it. It's the one who's willing to wait."
  {at: 'customer', make: () => ({comp: WaitingShot, finish: {seed: 6}})},
  // "Every no makes the next yes worth more."
  {at: 'Every', make: () => ({comp: BoxShot, finish: {seed: 6}})},
  // "The price was never the barrier. The barrier was the point." — the bookend: the tag, face-down
  {at: 'price', make: () => ({comp: () => <PriceTagShot faceDown />, finish: {seed: 6}})},
];
