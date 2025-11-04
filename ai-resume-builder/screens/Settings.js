import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import { useThemeContext } from '@/contexts/ThemeContext';

export default function SettingsScreen() {
    const router = useRouter();
    const { user, logout } = useAuth();
    const { isDark, toggleTheme } = useThemeContext();

    const handleLogout = () => {
        Alert.alert('Logout', 'Are you sure you want to log out?', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Logout', onPress: logout },
        ]);
    };

    // 🎨 Define theme colors
    const colors = {
        background: isDark ? ['#0f172a', '#1e293b'] : ['#f0f4ff', '#ffffff'],
        card: isDark ? '#1e293b' : '#ffffff',
        text: isDark ? '#f9fafb' : '#111827',
        subtext: isDark ? '#9ca3af' : '#6B7280',
        sectionTitle: isDark ? '#d1d5db' : '#374151',
        icon: isDark ? '#818cf8' : '#4F46E5',
        border: isDark ? '#374151' : '#E5E7EB',
    };

    return (
        <LinearGradient colors={colors.background} style={styles.container}>
            <ScrollView
                contentContainerStyle={styles.scrollContainer}
                showsVerticalScrollIndicator={false}
            >
                {/* Header */}
                <View style={styles.headerContainer}>
                    <Ionicons name="settings-outline" size={60} color={colors.icon} />
                    <Text style={[styles.title, { color: colors.text }]}>Settings</Text>
                    <Text style={[styles.subtitle, { color: colors.subtext }]}>
                        Manage your account and preferences
                    </Text>
                </View>

                {/* Profile Info */}
                <View style={[styles.profileCard, { backgroundColor: colors.card, shadowOpacity: isDark ? 0.2 : 0.05 }]}>
                    <Ionicons name="person-circle-outline" size={50} color={colors.icon} />
                    <View>
                        <Text style={[styles.profileName, { color: colors.text }]}>{user?.name || 'John Doe'}</Text>
                        <Text style={[styles.profileEmail, { color: colors.subtext }]}>{user?.email || 'johndoe@email.com'}</Text>
                    </View>
                </View>

                {/* Account Section */}
                <SettingsSection title="Account" color={colors.sectionTitle}>
                    <SettingsItem
                        icon="person-outline"
                        label="Edit Profile"
                        onPress={() => router.push('/(tabs)/editProfile')}
                        colors={colors}
                    />
                    <SettingsItem
                        icon="lock-closed-outline"
                        label="Change Password"
                        onPress={() => router.push('/(tabs)/changePassword')}
                        colors={colors}
                    />
                </SettingsSection>

                {/* App Preferences */}
                <SettingsSection title="App Preferences" color={colors.sectionTitle}>
                    <SettingsItem
                        icon="moon-outline"
                        label={`Dark Mode: ${isDark ? 'On' : 'Off'}`}
                        onPress={toggleTheme}
                        colors={colors}
                    />
                    <SettingsItem
                        icon="notifications-outline"
                        label="Notifications"
                        onPress={() => Alert.alert('Coming soon!')}
                        colors={colors}
                    />
                </SettingsSection>

                {/* Support */}
                <SettingsSection title="Help & Support" color={colors.sectionTitle}>
                    <SettingsItem icon="help-circle-outline" label="FAQ" onPress={() => Alert.alert('Coming soon!')} colors={colors} />
                    <SettingsItem icon="mail-outline" label="Contact Us" onPress={() => Alert.alert('Email us at support@airesume.com')} colors={colors} />
                </SettingsSection>

                {/* Logout */}
                <TouchableOpacity
                    style={[styles.logoutBtn, { backgroundColor: isDark ? '#7f1d1d' : '#FEE2E2' }]}
                    onPress={handleLogout}
                >
                    <Ionicons name="log-out-outline" size={22} color="#EF4444" style={{ marginRight: 8 }} />
                    <Text style={[styles.logoutText, { color: isDark ? '#fecaca' : '#EF4444' }]}>Logout</Text>
                </TouchableOpacity>
            </ScrollView>
        </LinearGradient>
    );
}

/* ───────────── Helper Components ───────────── */
export const SettingsSection = ({ title, children, color }) => (
    <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color }]}>{title}</Text>
        <View style={styles.sectionContent}>{children}</View>
    </View>
);

export const SettingsItem = ({ icon, label, onPress, colors }) => (
    <TouchableOpacity
        style={[styles.itemRow, { borderBottomColor: colors.border, backgroundColor: colors.card }]}
        onPress={onPress}
    >
        <View style={styles.itemLeft}>
            <Ionicons name={icon} size={22} color={colors.icon} />
            <Text style={[styles.itemLabel, { color: colors.text }]}>{label}</Text>
        </View>
        <Ionicons name="chevron-forward-outline" size={20} color={colors.subtext} />
    </TouchableOpacity>
);

/* ───────────── Styles ───────────── */
const styles = StyleSheet.create({
    container: { flex: 1 },
    scrollContainer: { padding: 20, paddingBottom: 80 },
    headerContainer: { alignItems: 'center', marginBottom: 30 },
    title: { fontSize: 26, fontWeight: '700', marginTop: 10 },
    subtitle: { fontSize: 15, marginTop: 6 },
    profileCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderRadius: 12,
        shadowColor: '#000',
        shadowRadius: 5,
        shadowOffset: { width: 0, height: 2 },
        marginBottom: 30,
        gap: 12,
    },
    profileName: { fontSize: 18, fontWeight: '600' },
    profileEmail: { fontSize: 14 },
    section: { marginBottom: 25 },
    sectionTitle: { fontSize: 16, fontWeight: '700', marginBottom: 10 },
    sectionContent: {
        borderRadius: 12,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOpacity: 0.04,
        shadowRadius: 4,
        shadowOffset: { width: 0, height: 2 },
    },
    itemRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 14,
        paddingHorizontal: 16,
        borderBottomWidth: 1,
    },
    itemLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    itemLabel: { fontSize: 16 },
    logoutBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 20,
        paddingVertical: 14,
        borderRadius: 10,
    },
    logoutText: { fontWeight: '600', fontSize: 16 },
});
