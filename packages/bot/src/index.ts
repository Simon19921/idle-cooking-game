// The robot player and its pacing targets (WO-08), and the tour it goes round (WO-20).
export { type Arrival, arrivalOf, type Cards, choose, type Options, play, type Player, PLAYERS, type Run, type Visit, withAllCards } from './play.ts';
export { judge, type Measure, measure, table, type Target, TARGETS, time, type Verdict } from './targets.ts';
export { arrive, lapLengths, plainTour, type Trial, trial } from './tour.ts';
