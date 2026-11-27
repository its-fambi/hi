import React from 'react';
import { View, StyleSheet, Image, ActivityIndicator, Text } from 'react-native';
import { colors } from '../constants/colors';

interface LoadingScreenProps {
  isLoading: boolean;
  onFinish: () => void;
}

const LoadingScreen: React.FC<LoadingScreenProps> = ({ isLoading, onFinish }) => {
  if (!isLoading) {
    onFinish();
    return null;
  }

  return (
    <View style={styles.container}>
      <View style={styles.emblemContainer}>
        <Image source={require('../assets/images/icon.png')} style={styles.emblem} />
      </View>

      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color={colors.interactive.primary} />
        <Text style={styles.text}>Loading Closet Roulette...</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#101014',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  emblemContainer: {
    marginBottom: 20,
    opacity: 0.8,
  },
  emblem: {
    width: 150,
    height: 150,
  },
  loaderContainer: {
    alignItems: 'center',
    marginTop: 20,
  },
  text: {
    marginTop: 10,
    color: '#fff',
    fontSize: 16,
  },
});

export default LoadingScreen;