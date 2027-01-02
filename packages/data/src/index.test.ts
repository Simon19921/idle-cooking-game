import { expect, test } from 'vitest';
import { data } from './index.ts';
import { tableProblems, type Tables } from './schema.ts';

const copy = () => JSON.parse(JSON.stringify(data)) as Tables;
type Break = (t: Tables) => unknown;

test('the tables of the game are accepted, and nobody can change them', () => {
  expect(tableProblems(copy())).toEqual([]);
  expect(() => ((data as unknown as Tables).stations.stations[0]!.cost = 1)).toThrow();
});

test.each<[string, Break, string]>([
  ['a free station', (t) => (t.stations.stations[1]!.cost = 0), 'stations.json, stations.1.cost'],
  ['a price that never grows', (t) => (t.stations.stations[1]!.growth = 1), 'stations.json, stations.1.growth'],
  ['a number written as text', (t) => (t.stations.stations[1]!.income = '3' as never), 'stations.json, stations.1.income'],
  ['the same station twice', (t) => (t.stations.stations[1]!.id = 'toast'), '"toast" is used twice'],
  ['milestones out of order', (t) => (t.stations.milestones = [10, 5]), 'stations.json, milestones: must go up'],
  ['a waste meter under x1', (t) => (t.stations.wasteMeter.passive = 0.5), 'stations.json, wasteMeter.passive'],
  ['a waste meter past its maximum', (t) => (t.stations.wasteMeter.engaged = 3), 'stations.json, wasteMeter: must go up'],
  ['no stars', (t) => delete (t.stations as Partial<Tables['stations']>).stars, 'stations.json, stars'],
  ['places that never get dearer', (t) => (t.stations.tour.costPerPlace = 1), 'stations.json, tour.costPerPlace'],
  ['more dishes in a place than there are', (t) => (t.stations.tour.dishes = 9), 'stations.json, tour.dishes'],
  ['leftovers for a dish that does not exist', (t) => (t.kitchen.leftovers[0]!.into = 'sushi'), 'kitchen.json: there is no station "sushi"'],
  ['an unknown field', (t) => Object.assign(t.steps[0]!, { sped: 2 }), 'steps.json, 0'],
  ['a step that gets no faster', (t) => (t.steps[0]!.speedPerLevel = 1), 'steps.json, 0.speedPerLevel'],
  ['a card for no station', (t) => (t.cards[1]!.job = { kind: 'multiply', target: 'sushi', by: 2 }), 'there is no station "sushi"'],
  ['a card that does nothing known', (t) => (t.cards[1]!.job = { kind: 'explode' } as never), 'cards.json, 1.job'],
  ['a date that does not exist', (t) => (t.events[1] = { id: 'sugar-shack', kind: 'season', from: '02-30', days: 3 }), 'events.json, 1.from'],
  ['a place with a rule that does not exist', (t) => ((t.places.places[1] as { rule: string }).rule = 'storm'), 'places.json, places.1.rule'],
  ['two places with the same rule', (t) => (t.places.places[2]!.rule = 'rise'), 'places.json, places: gives the same rule to two places'],
  ['places the tour does not count', (t) => t.places.places.pop(), 'places.json: lists 5 places'],
  ['waves with no calm between them', (t) => (t.places.rules.crowd.wave = 4), 'places.json, rules: crowd: the waves must leave guests'],
  ['a pair that breaks a rule', (t) => t.places.pairs.push({ rule: 'crowd', with: 'tide', numbers: { wave: 5 } }), 'places.json, rules: with tide, crowd'],
  ['a rule paired with itself', (t) => t.places.pairs.push({ rule: 'tide', with: 'tide', numbers: { fresh: 1.5 } }), 'paired with itself'],
  ['a place without its name', (t) => delete t.strings['place.bakery'], 'strings.json, place.bakery: is missing'],
  ['a text without its French', (t) => delete (t.strings['station.soup'] as Partial<Tables['strings'][string]>).fr, 'strings.json, station.soup.fr'],
  ['an empty French text', (t) => (t.strings['station.soup']!.fr = ' '), 'strings.json, station.soup.fr'],
  ['movements faster than the design allows', (t) => (t.scene.speed.max = 2), 'scene.json, speed.max'],
  ['more moving pieces than the design allows', (t) => (t.scene.pieces.max = 300), 'scene.json, pieces.max'],
  ['a shape the app can not draw', (t) => (t.scene.dishes[0]!.cook = 'wok' as never), 'scene.json, dishes.0.cook'],
  ['movements for a dish that does not exist', (t) => t.scene.dishes.push({ ...t.scene.dishes[0]!, id: 'sushi' }), 'scene.json, sushi: there is no station'],
  ['one of the first three dishes without movements', (t) => (t.scene.dishes = t.scene.dishes.slice(1)), 'scene.json, dishes: "toast" has no movements'],
  ['loads that do not start at the first milestone', (t) => (t.scene.loads[0]!.fromMilestone = 1), 'scene.json, loads: must start at milestone 0'],
  ['a card without its joke', (t) => delete t.strings['card.label-maker.joke'], 'strings.json, card.label-maker.joke: is missing'],
  ['screen pieces out of the design\'s order', (t) => ([t.reveal.pieces[1]!.id, t.reveal.pieces[2]!.id] = ['soup', 'upgrades']), 'reveal.json, pieces: must list every piece once'],
  ['a screen piece that waits for a dish that does not exist', (t) => (t.reveal.pieces[1]!.when = { kind: 'level', station: 'sushi', level: 1 }), 'reveal.json, upgrades: there is no station "sushi"'],
  ['a screen piece that waits for a card that does not exist', (t) => (t.reveal.pieces[1]!.when = { kind: 'card', card: 'magic-pan' }), 'reveal.json, upgrades: there is no card "magic-pan"'],
  ['a screen piece that waits for something the game does not count', (t) => (t.reveal.pieces[1]!.when = { kind: 'coins', coins: 5 } as never), 'reveal.json, pieces.1.when'],
])('%s is refused, and the message says where', (_, spoil, said) => {
  const t = copy();
  spoil(t);
  const problems = tableProblems(t);
  expect(problems).toHaveLength(1);
  expect(problems[0]).toContain(said);
});

test('a dish whose art is still to draw has the marked placeholder in every shape, never a mix', () => {
  for (const d of data.scene.dishes) {
    const missing = [d.prep, d.cook, d.serve, d.leftover].filter((s) => s === 'missing').length;
    expect([0, 4], d.id).toContain(missing);
  }
});
