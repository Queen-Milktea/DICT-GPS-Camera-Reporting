import { captureRef } from 'react-native-view-shot';

export async function createStampedImage(ref: React.RefObject<any>) {
  return captureRef(ref, { format: 'jpg', quality: 0.9 });
}