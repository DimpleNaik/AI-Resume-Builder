import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Dimensions,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import { useThemeContext } from '@/contexts/ThemeContext';
import { getThemeColors } from '@/theme/colors';


const SCREEN_WIDTH = Dimensions.get('window').width;
const SIDEBAR_WIDTH = 260;

export default function Dashboard() {
  const { user, signOut, savedResumes } = useAuth();
  const router = useRouter();

  const [sidebarVisible, setSidebarVisible] = useState(false);
  const [showResumes, setShowResumes] = useState(false);
  const animation = useRef(new Animated.Value(-SIDEBAR_WIDTH)).current;

  const { isDark } = useThemeContext();
  const colors = getThemeColors(isDark);


  useEffect(() => {
    Animated.timing(animation, {
      toValue: sidebarVisible ? 0 : -SIDEBAR_WIDTH,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [sidebarVisible]);

  const handleSignOut = async () => {
    try {
      await signOut();
      router.replace('/login');
    } catch (error) {
      Alert.alert('Logout Error', 'Failed to sign out');
    }
  };

  const toggleSidebar = () => setSidebarVisible(!sidebarVisible);
  const handleShowResumes = () => {
    setShowResumes(true);
    setSidebarVisible(false);
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.resumeItem}
      onPress={() =>
        router.push({
          pathname: '/resumePreview',
          params: { resumeData: JSON.stringify(item.data) },
        })
      }
    >
      <Ionicons name="document-text-outline" size={22} color="#4f46e5" />
      <Text style={styles.resumeTitle}>{item.fileName}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Gradient Header */}
      <LinearGradient colors={colors.gradient} style={styles.header}>
        <TouchableOpacity onPress={toggleSidebar} style={styles.menuButton}>
          <Ionicons name="menu" size={26} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Dashboard</Text>
      </LinearGradient>

      {/* Welcome Section */}
      <View style={styles.welcomeContainer}>
        <Text style={[styles.welcome, { color: colors.text }]}>👋 Welcome, {user?.name}!</Text>
        <Text style={styles.email}>{user?.email}</Text>
      </View>

      {/* Overlay for Sidebar */}
      {sidebarVisible && <Pressable style={[styles.sidebar, { backgroundColor: colors.card }] } onPress={toggleSidebar} />}

      {/* Sidebar */}
      <Animated.View style={[styles.sidebar, { transform: [{ translateX: animation }] }]}>
        <Text style={styles.sidebarHeader}>Menu</Text>

        <TouchableOpacity style={styles.sidebarItem} onPress={handleShowResumes}>
          <Ionicons name="list-outline" size={20} color="#4f46e5" />
          <Text style={styles.sidebarText}>My Resumes</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.sidebarItem, { marginTop: 10 }]}
          onPress={handleSignOut}
        >
          <Ionicons name="exit-outline" size={20} color="#ef4444" />
          <Text style={[styles.sidebarText, { color: '#ef4444' }]}>Sign Out</Text>
        </TouchableOpacity>
      </Animated.View>

      {/* Main Content */}
      {showResumes ? (
        savedResumes.length > 0 ? (
          <FlatList
            data={savedResumes}
            keyExtractor={(item) => item.fileName}
            renderItem={renderItem}
            contentContainerStyle={{ paddingBottom: 60 }}
          />
        ) : (
          <View style={styles.emptyContainer}>
            <Ionicons name="folder-open-outline" size={50} color="#9ca3af" />
            <Text style={styles.noResumesText}>No saved resumes yet.</Text>
          </View>
        )
      ) : (
        <View style={styles.instructionsContainer}>
          <Ionicons name="arrow-back-circle-outline" size={60} color="#4f46e5" />
          <Text style={styles.instructionsText}>
            Tap the menu icon to view your resumes or sign out.
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb' },
  header: {
    paddingTop: 60,
    paddingBottom: 20,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 5,
  },
  menuButton: { marginRight: 14 },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#fff',
  },
  welcomeContainer: {
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  welcome: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
  },
  email: {
    fontSize: 15,
    color: '#6b7280',
  },
  overlay: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  sidebar: {
    position: 'absolute',
    top: 0,
    left: 0,
    height: '100%',
    width: SIDEBAR_WIDTH,
    backgroundColor: '#fff',
    paddingTop: 70,
    paddingHorizontal: 16,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowOffset: { width: 3, height: 0 },
    shadowRadius: 6,
    elevation: 6,
    zIndex: 999,
  },
  sidebarHeader: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 16,
  },
  sidebarItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  sidebarText: {
    fontSize: 16,
    marginLeft: 10,
    color: '#374151',
  },
  resumeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#eef2ff',
    marginHorizontal: 16,
    marginVertical: 8,
    padding: 16,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  resumeTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#312e81',
    marginLeft: 10,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 80,
  },
  noResumesText: {
    fontSize: 16,
    color: '#9ca3af',
    marginTop: 10,
  },
  instructionsContainer: {
    marginTop: 80,
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  instructionsText: {
    fontSize: 16,
    color: '#4b5563',
    textAlign: 'center',
    marginTop: 12,
  },
});
