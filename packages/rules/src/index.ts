// The game itself: state, actions, time. Pure: no date, no timer, no randomness but the seed in the state, no input or output.
export { type Action, apply, type Refusal, type Result } from './actions.ts';
export { costFactor, cooksBehind, has, incomeFactor, mixOfLap, passport, type Place, placeAt } from './places.ts';
export { type Amount, cardFactor, cleanOut, FIRST_STARS, isOpen, levels, meterFactor, portionValue, slowest, speedOf, starsExpected, starsFor, stationCost, stepCost, tableFactor } from './prices.ts';
export { type Freshness, levelOf, MAX_LEVEL, newGame, type State, type Stock, TICKS } from './state.ts';
export { away, flow, incomePerSecond, step } from './time.ts';
