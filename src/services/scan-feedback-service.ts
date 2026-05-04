import * as Haptics from 'expo-haptics';
import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import { getScanFeedbackSettings } from '@/repositories/settings-repository';

const successSoundSource = require('../../assets/sounds/scan-success.wav');
const failureSoundSource = require('../../assets/sounds/scan-fail.wav');

let audioConfigured = false;
let successPlayer: AudioPlayer | null = null;
let failurePlayer: AudioPlayer | null = null;

async function ensureAudioConfigured(): Promise<void> {
  if (audioConfigured) {
    return;
  }

  await setAudioModeAsync({
    playsInSilentMode: true,
    interruptionMode: 'duckOthers'
  });
  audioConfigured = true;
}

function getPlayer(kind: 'success' | 'failure'): AudioPlayer {
  if (kind === 'success') {
    successPlayer ??= createAudioPlayer(successSoundSource, { keepAudioSessionActive: true });
    return successPlayer;
  }

  failurePlayer ??= createAudioPlayer(failureSoundSource, { keepAudioSessionActive: true });
  return failurePlayer;
}

async function playSound(kind: 'success' | 'failure', volume: number): Promise<void> {
  await ensureAudioConfigured();
  const player = getPlayer(kind);
  player.volume = volume;

  try {
    await player.seekTo(0);
  } catch {
    // Best effort rewind for very short feedback sounds.
  }

  player.play();
}

export async function playScanSuccessFeedback(): Promise<void> {
  const settings = await getScanFeedbackSettings();

  if (settings.hapticsEnabled) {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }

  if (settings.soundEnabled) {
    await playSound('success', settings.soundVolume);
  }
}

export async function playScanFailureFeedback(): Promise<void> {
  const settings = await getScanFeedbackSettings();

  if (settings.hapticsEnabled) {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
  }

  if (settings.soundEnabled && settings.failureSoundEnabled) {
    await playSound('failure', settings.soundVolume);
  }
}
