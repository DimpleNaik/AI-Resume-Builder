import * as SecureStore from 'expo-secure-store';
import React, { createContext, useContext, useEffect, useState } from 'react';
import axios from 'axios';

interface User {
  id: string;
  email: string;
  name: string;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (name: string, email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  resumeData?: ResumeData;
  // saveResumeData: (data: ResumeData) => void;
  savedResumes: SavedResume[];
  saveResume: (fileName: string, data: ResumeData) => Promise<void>;
  handleSuggestSkills: (jobRole: string) => Promise<string[]>;
}

interface ResumeData {
  personalInfo: {
    fullName: string;
    email: string;
    phone: string;
  };
  educationList: {
    id: string;
    school: string;
    degree: string;
    year: string;
  }[];
  experienceList: {
    id: string;
    company: string;
    role: string;
    years: string;
  }[];
  skills: string;
}

interface SavedResume {
  fileName: string;
  data: ResumeData;
}


const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

const STORAGE_KEY = 'savedResumes';
export const API_BASE_URL = 'https://foo-disclose-thorough-isp.trycloudflare.com';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [resumeData, setResumeData] = useState<ResumeData | undefined>(undefined);
  const [savedResumes, setSavedResumes] = useState<SavedResume[]>([]);
  // Check for existing user data on app start
  useEffect(() => {

    checkAuthState();
    loadSavedResumes
  }, []);

  const loadSavedResumes = async () => {
    try {
      const savedData = await SecureStore.getItemAsync(STORAGE_KEY);
      if (savedData) {
        setSavedResumes(JSON.parse(savedData));
      }
    } catch (e) {
      console.error('Failed to load saved resumes', e);
    }
  };

  // const saveResumeData = (data: ResumeData) => {
  //   // In real app, save to backend / Firebase under user ID
  //   setResumeData(data);
  //   console.log('Resume data saved for user:', user?.email);
  // };

  const checkAuthState = async () => {
    try {
      const userData = await SecureStore.getItemAsync('userData');
      const userToken = await SecureStore.getItemAsync('userToken');

      if (userData && userToken) {
        const parsedUser = JSON.parse(userData);
        setUser(parsedUser);
        console.log('User found in storage:', parsedUser);
      } else {
        console.log('No user found in storage');
      }
    } catch (error) {
      console.error('Error checking auth state:', error);
    } finally {
      setIsLoading(false);
    }
  };
  const saveResume = async (fileName: string, data: ResumeData) => {
    try {
      const newResume = { fileName, data };
      const updatedResumes = [...savedResumes.filter(r => r.fileName !== fileName), newResume];
      setSavedResumes(updatedResumes);
      await SecureStore.setItemAsync(STORAGE_KEY, JSON.stringify(updatedResumes));
      console.log(`Saved resume "${fileName}"`);
    } catch (e) {
      console.error('Failed to save resume', e);
      throw e;
    }
  };

  const signIn = async (email: string, password: string) => {
    console.log('sign in function called ')
    try {
      setIsLoading(true);

      // TODO: Replace with actual authentication logic
      // Simulate API call
      const response = await axios.post(`${API_BASE_URL}/token`, new URLSearchParams({
        username: email,
        password: password
      }), {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      })

      console.log('response of signin ', response)
      const token = response.data.access_token;

      console.log('token of signin ', token)


      console.log('access token in frontend: ', token)
      // await new Promise(resolve => setTimeout(resolve, 1000));

      // fetch user info
      const userResponse = await axios.get(`${API_BASE_URL}/me`, {
        headers: { Authorization: `Bearer ${token}` },
      })

      const userData = userResponse.data;

      // securestore
      await SecureStore.setItemAsync('userToken', token);
      await SecureStore.setItemAsync('userData', JSON.stringify(userData));

      setUser(userData);
      console.log('User signed in:', userData);
    } catch (error) {
      console.error('Sign in error:', error);
      throw new Error('Sign in failed');
    } finally {
      setIsLoading(false);
    }
  };

  const signUp = async (name: string, email: string, password: string) => {
  console.log('signup function in context');
  try {
    setIsLoading(true);
    const response = await axios.post(`${API_BASE_URL}/register`, {
      email,
      name,
      password,
    });
    console.log('register response', response);

    // Sign in automatically after successful registration
    await signIn(email, password);

  } catch (error: any) {
    if (axios.isAxiosError(error)) {
      // Check for 400 from backend
      if (error.response?.status === 409) {
        alert(error.response.data.detail); // "Email already exists"
      } else {
        alert('Registration failed. Please try again.');
      }
    } else {
      console.error(error);
    }
  } finally {
    setIsLoading(false);
  }
};


  const signOut = async () => {
    try {
      console.log('Starting sign out process...');
      setIsLoading(true);
      await SecureStore.deleteItemAsync('userToken');
      await SecureStore.deleteItemAsync('userData');
      setUser(null);


    } catch (error) {
      console.error('Error during sign out:', error);
      // Even if deletion fails, clear the user state
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

    const handleSuggestSkills = async (jobRole: string) => {
    if (!jobRole.trim()) {
      throw new Error('Please enter a job role first.');
    }

    try {
      console.log('try entered')
      const token = await SecureStore.getItemAsync('userToken');
      console.log('token check ', token)
      if (!token) throw new Error('No token found. Please log in again.');

      const response = await axios.post(
        `${API_BASE_URL}/suggest-skills`,
        { role: jobRole },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      console.log('response of suggest skills ', response)

      return response.data.skills;
    } catch (error: any) {
      console.error('AI Suggest Skills error:', error.response?.data || error.message);
      throw new Error(
        error.response?.data?.detail || 'Failed to fetch AI-based skills.'
      );
    }
  };



  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        signIn,
        signUp,
        signOut,
        resumeData,
        // saveResumeData,
        savedResumes,
        saveResume,
        handleSuggestSkills,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
