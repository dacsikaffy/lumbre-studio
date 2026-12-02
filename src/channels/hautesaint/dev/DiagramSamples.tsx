/** Dev: one composition per archival diagram, with example props. */
import React from 'react';
import {INSIDER, SEATED} from '../characters/cast';
import {InversionShot, MeterShot, RuleHeaderShot, SplitShot, TimerShot, TrendShot} from '../scenes/Diagrams';

export const DiagTimer: React.FC = () => <TimerShot />;
export const DiagMeter: React.FC = () => <MeterShot />;
export const DiagInversion: React.FC = () => <InversionShot />;
export const DiagSplitFigures: React.FC = () => <SplitShot title="NOTICED ≠ RICHEST" left={{label: 'NOTICED', a: INSIDER}} right={{label: 'RICHEST', a: SEATED, dark: true}} />;
export const DiagSplitBars: React.FC = () => <SplitShot title="SAME MANNERS" left={{label: 'THE HOST', bar: 0.8}} right={{label: 'THE WAITER', bar: 0.8}} />;
export const DiagTrend: React.FC = () => <TrendShot />;
export const DiagRule: React.FC = () => <RuleHeaderShot numeral="I" name="THE SILENCE" />;
