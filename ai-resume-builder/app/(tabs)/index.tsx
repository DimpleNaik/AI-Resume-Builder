import { useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useThemeContext } from '@/contexts/ThemeContext';
import { getThemeColors } from '@/theme/colors';

export default function HomeScreen() {
  const router = useRouter();
  const { isDark } = useThemeContext();
  const colors = getThemeColors(isDark);

  useEffect(() => {
    console.log('mounted home screen');
  }, []);

  // ✅ Conditionally render gradient only for dark mode
  const Wrapper = ({ children }) => {
    if (isDark) {
      return (
        <LinearGradient colors={colors.gradient} style={styles.container}>
          {children}
        </LinearGradient>
      );
    }
    return <View style={[styles.container, { backgroundColor: '#ffffff' }]}>{children}</View>;
  };

  return (
    <Wrapper>
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerContainer}>
          <Ionicons name="document-text-outline" size={60} color={colors.accent} />
          <Text style={[styles.title, { color: colors.text }]}>AI Resume Builder</Text>
          <Text style={[styles.subtitle, { color: colors.subtext }]}>
            Build professional resumes with AI-powered suggestions and stunning templates.
          </Text>
        </View>

        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.button, { backgroundColor: colors.accent }]}
            onPress={() => router.push('/(auth)/resumeEditor')}
          >
            <Ionicons name="create-outline" size={20} color="#fff" style={styles.icon} />
            <Text style={styles.buttonText}>Create New Resume</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, { backgroundColor: '#6366F1' }]}
            onPress={() => router.push('/(tabs)/dashboard')}
          >
            <Ionicons name="albums-outline" size={20} color="#fff" style={styles.icon} />
            <Text style={styles.buttonText}>My Resumes</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, { backgroundColor: '#818CF8' }]}
            onPress={() => router.push('/(tabs)/browse')}
          >
            <Ionicons name="search-outline" size={20} color="#fff" style={styles.icon} />
            <Text style={styles.buttonText}>Browse Examples</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, { backgroundColor: '#A5B4FC' }]}
            onPress={() => router.push('/(tabs)/settings')}
          >
            <Ionicons name="settings-outline" size={20} color="#fff" style={styles.icon} />
            <Text style={styles.buttonText}>Settings</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </Wrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
    paddingHorizontal: 25,
  },
  headerContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    marginTop: 10,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    marginTop: 10,
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 10,
  },
  buttonContainer: {
    width: '100%',
    gap: 16,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  icon: {
    marginRight: 8,
  },
});
