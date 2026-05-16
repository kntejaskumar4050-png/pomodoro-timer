import { Audio } from 'expo-av';

/**
 * Play the bundled short WAV tone. Safe to call repeatedly.
 */
export async function playAlarmSound() {
  try {
    await Audio.setAudioModeAsync({
      playsInSilentModeIOS: true,
      staysActiveInBackground: false,
    });
    const { sound } = await Audio.Sound.createAsync(require('../assets/alarm.wav'));
    sound.setOnPlaybackStatusUpdate((status) => {
      if (status.isLoaded && status.didJustFinish) {
        sound.unloadAsync().catch(() => {});
      }
    });
    await sound.playAsync();
  } catch {
    // Sound is optional; failures should not break the timer flow.
  }
}
