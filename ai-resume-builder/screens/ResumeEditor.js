import { router, useNavigation } from 'expo-router';
import { useLocalSearchParams } from 'expo-router';
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ActivityIndicator
} from 'react-native';
import { useThemeContext } from '@/contexts/ThemeContext';
import { getThemeColors } from '@/theme/colors';
import { API_BASE_URL } from '@/contexts/AuthContext';
import { useAuth } from '@/contexts/AuthContext';

export default function ResumeEditor() {
  const [personalInfo, setPersonalInfo] = useState({
    fullName: '',
    email: '',
    phone: '',
  });

  const navigation = useNavigation
  const { handleSuggestSkills } = useAuth();

  const [educationList, setEducationList] = useState([
    { id: Date.now(), school: '', degree: '', year: '' },
  ]);

  const [experienceList, setExperienceList] = useState([
    { id: Date.now() + 1, company: '', role: '', years: '' },
  ]);

  const [skills, setSkills] = useState('');
  const [note, setNote] = useState('');

  const [jobRole, setJobRole] = useState('');
  const [loading, setLoading] = useState(false);

  const params = useLocalSearchParams();

  useEffect(() => {
  if (params.resumeData) {
    try {
      const data = JSON.parse(params.resumeData);
      setPersonalInfo(data.personalInfo || { fullName: '', email: '', phone: '' });
      setEducationList(data.educationList || [{ id: Date.now(), school: '', degree: '', year: '' }]);
      setExperienceList(data.experienceList || [{ id: Date.now(), company: '', role: '', years: '' }]);
      setSkills(data.skills || '');
    } catch (err) {
      console.error('Error parsing resume data:', err);
    }
  }
  // 👇 run only once
}, []);


  const { isDark } = useThemeContext();
  const colors = getThemeColors(isDark);

  const updateEducation = (id, field, value) => {
    setEducationList(educationList.map(item =>
      item.id === id ? { ...item, [field]: value } : item
    ));
  };

  const addEducation = () => {
    setEducationList([...educationList, { id: Date.now(), school: '', degree: '', year: '' }]);
  };

  const updateExperience = (id, field, value) => {
    setExperienceList(experienceList.map(item =>
      item.id === id ? { ...item, [field]: value } : item
    ));
  };

  const addExperience = () => {
    setExperienceList([...experienceList, { id: Date.now(), company: '', role: '', years: '' }]);
  };

  const handleSave = () => {
    if (!personalInfo.fullName || !personalInfo.email) {
      Alert.alert('Validation Error', 'Please fill your name and email');
      return;
    }

    const resumeData = {
      personalInfo,
      educationList,
      experienceList,
      skills,
    };

    router.replace({
      pathname: '/resumePreview',
      params: { resumeData: JSON.stringify(resumeData) },
    });

    Alert.alert('Saved', 'Your resume has been saved successfully!');
  };

  const suggestSkillsWithAI = async () => {
    try {
      setLoading(true);
      const suggestedSkills = await handleSuggestSkills(jobRole);

      // Handle both skills and note from the response text
      if (suggestedSkills) {
        const parts = suggestedSkills.split('Note:');
        const skillsPart = parts[0].trim();
        const notePart = parts[1] ? 'Note:' + parts[1].trim() : '';

        setSkills(skillsPart);
        setNote(notePart);
      }

      Alert.alert('AI Suggestion', 'Skills have been suggested based on your role!');
    } catch (error) {
      Alert.alert('Error', error.message || 'Failed to fetch AI-based skills.');
    } finally {
      setLoading(false);
    }
  };




  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingBottom: 60 }}
      showsVerticalScrollIndicator={false}
    >
      <Text style={[styles.sectionTitle, { color: colors.text }]}>
        Personal Information
      </Text>

      <TextInput
        style={[styles.input, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
        placeholder="Full Name"
        placeholderTextColor={colors.subtext}
        value={personalInfo.fullName}
        onChangeText={text => setPersonalInfo({ ...personalInfo, fullName: text })}
      />
      <TextInput
        style={[styles.input, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
        placeholder="Email"
        placeholderTextColor={colors.subtext}
        keyboardType="email-address"
        value={personalInfo.email}
        onChangeText={text => setPersonalInfo({ ...personalInfo, email: text })}
      />
      <TextInput
        style={[styles.input, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
        placeholder="Phone"
        placeholderTextColor={colors.subtext}
        keyboardType="phone-pad"
        value={personalInfo.phone}
        onChangeText={text => setPersonalInfo({ ...personalInfo, phone: text })}
      />

      <Text style={[styles.sectionTitle, { color: colors.text }]}>Education</Text>
      {educationList.map((edu) => (
        <View key={edu.id} style={styles.group}>
          <TextInput
            style={[styles.input, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
            placeholder="School"
            placeholderTextColor={colors.subtext}
            value={edu.school}
            onChangeText={text => updateEducation(edu.id, 'school', text)}
          />
          <TextInput
            style={[styles.input, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
            placeholder="Degree"
            placeholderTextColor={colors.subtext}
            value={edu.degree}
            onChangeText={text => updateEducation(edu.id, 'degree', text)}
          />
          <TextInput
            style={[styles.input, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
            placeholder="Year"
            placeholderTextColor={colors.subtext}
            keyboardType="numeric"
            value={edu.year}
            onChangeText={text => updateEducation(edu.id, 'year', text)}
          />
        </View>
      ))}
      <TouchableOpacity
        style={[styles.addButton, { backgroundColor: colors.accent }]}
        onPress={addEducation}
      >
        <Text style={styles.addButtonText}>+ Add Education</Text>
      </TouchableOpacity>

      <Text style={[styles.sectionTitle, { color: colors.text }]}>Experience</Text>
      {experienceList.map((exp) => (
        <View key={exp.id} style={styles.group}>
          <TextInput
            style={[styles.input, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
            placeholder="Company"
            placeholderTextColor={colors.subtext}
            value={exp.company}
            onChangeText={text => updateExperience(exp.id, 'company', text)}
          />
          <TextInput
            style={[styles.input, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
            placeholder="Role"
            placeholderTextColor={colors.subtext}
            value={exp.role}
            onChangeText={text => updateExperience(exp.id, 'role', text)}
          />
          <TextInput
            style={[styles.input, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
            placeholder="Years"
            placeholderTextColor={colors.subtext}
            keyboardType="numeric"
            value={exp.years}
            onChangeText={text => updateExperience(exp.id, 'years', text)}
          />
        </View>
      ))}
      <TouchableOpacity
        style={[styles.addButton, { backgroundColor: colors.accent }]}
        onPress={addExperience}
      >
        <Text style={styles.addButtonText}>+ Add Experience</Text>
      </TouchableOpacity>

      <Text style={[styles.sectionTitle, { color: colors.text }]}>Job Role</Text>
      <TextInput
        style={[styles.input, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
        placeholder="Enter your desired role (e.g., Frontend Developer)"
        placeholderTextColor={colors.subtext}
        value={jobRole}
        onChangeText={setJobRole}
      />

      <TouchableOpacity
        style={[styles.saveButton, { backgroundColor: isDark ? '#7c3aed' : '#8b5cf6' }]}
        onPress={suggestSkillsWithAI}
        disabled={loading}
      >
        <Text style={styles.saveButtonText}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text>Suggest Skills with AI</Text>}
        </Text>
      </TouchableOpacity>

      <Text style={[styles.sectionTitle, { color: colors.text }]}>Skills</Text>
      <TextInput
        style={[
          styles.input,
          styles.multilineInput,
          {
            backgroundColor: colors.card,
            color: colors.text,
            borderColor: colors.border,
          },
        ]}
        placeholder="List your skills separated by commas"
        placeholderTextColor={colors.subtext}
        value={skills}
        onChangeText={setSkills}
        multiline
        textAlignVertical="top"
        scrollEnabled={false}
      />

      {note ? (
        <Text style={[styles.noteText, { color: colors.subtext }]}>
          {note}
        </Text>
      ) : null}

      <TouchableOpacity
        style={[styles.saveButton, { backgroundColor: isDark ? '#059669' : '#10b981' }]}
        onPress={handleSave}
      >
        <Text style={styles.saveButtonText}>Save Resume</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    flex: 1,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginTop: 20,
    marginBottom: 12,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 12,
    fontSize: 16,
  },
  group: {
    marginBottom: 15,
  },
  addButton: {
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 15,
  },
  addButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  saveButton: {
    paddingVertical: 14,
    borderRadius: 8,
    marginTop: 30,
    marginBottom: 40,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 18,
  },
  noteText: {
    fontSize: 14,
    fontStyle: 'italic',
    marginBottom: 10,
    lineHeight: 20,
  },
  multilineInput: {
  minHeight: 100,
  lineHeight: 22,
  textAlign: 'left',
  flexWrap: 'wrap',
},

});
