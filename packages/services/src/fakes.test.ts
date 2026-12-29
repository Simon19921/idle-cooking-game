// Every fake passes the contract that a real adapter must pass.
import { createFakes, FakeClock, FakeStorage } from './index.ts';
import {
  adsContract,
  boardContract,
  clockContract,
  consentContract,
  crashesContract,
  feedbackContract,
  purchasesContract,
  remoteSettingsContract,
  statsContract,
  storageContract,
} from './contracts.ts';

const fakes = () => createFakes();

storageContract('FakeStorage', () => new FakeStorage());
const clock = new FakeClock();
clockContract('FakeClock', () => clock, async (ms) => clock.advance(ms));
adsContract('FakeAds', () => fakes().ads, 'double_tips');
purchasesContract('FakePurchases', () => fakes().purchases, 'remove_waiting');
statsContract('FakeStats', () => fakes().stats);
crashesContract('FakeCrashes', () => fakes().crashes);
remoteSettingsContract('FakeRemoteSettings', () => {
  const r = fakes().remoteSettings;
  r.give('{"version":1}');
  return r;
});
feedbackContract('FakeFeedback', () => fakes().feedback);
boardContract('FakeBoard', () => fakes().board);
consentContract('FakeConsent', () => fakes().consent);
