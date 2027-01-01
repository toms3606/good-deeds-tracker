import { Alert, Platform } from 'react-native';

export const confirmDelete = (title: string, onConfirm: () => void) => {
  const message = `"${title}" will be removed from this phone. This can't be undone.`;
  if (Platform.OS === 'web') {
    if (window.confirm(message)) onConfirm();
    return;
  }
  Alert.alert('Delete this deed?', message, [
    { text: 'Keep it', style: 'cancel' },
    { text: 'Delete', style: 'destructive', onPress: onConfirm },
  ]);
};
