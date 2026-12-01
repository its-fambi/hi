import { router } from 'expo-router';
import { useEffect } from 'react';

export default function RootIndex() {
  useEffect(() => {
    router.replace('/(tabs)/index');
  }, [router]);

  return null;
}