import { AdMob } from '@capacitor-community/admob';
import { isApp } from './native.js';

// Google's public test ad for rewarded video. Never a real id here.
const TEST_REWARDED = 'ca-app-pub-3940256099942544/5224354917';
let ready = false;

/** Returns 'reward', 'closed early', or an error text. */
export async function showTestAd() {
  if (!isApp) return 'only in the app';
  try {
    if (!ready) {
      await AdMob.initialize();
      ready = true;
    }
    await AdMob.prepareRewardVideoAd({ adId: TEST_REWARDED, isTesting: true });
    await AdMob.showRewardVideoAd();
    return 'reward';
  } catch (e) {
    if (e?.code === 'REWARDED_AD_CANCELLED') return 'closed early';
    return `error: ${String(e?.message || e).slice(0, 80)}`;
  }
}
