import { Platform } from 'react-native';

/**
 * Soft card shadows (Forest / Focus To-Do style elevation).
 */
export function cardShadow(elevatedColor = '#000000') {
  if (Platform.OS === 'web') {
    return {
      boxShadow: `0 8px 24px ${elevatedColor}12`,
    };
  }
  return {
    shadowColor: elevatedColor,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 6,
  };
}
