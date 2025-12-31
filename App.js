import React, { useState, useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View, SafeAreaView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Header from './components/Header';
import NotesSection from './components/NotesSection';
import AskSection from './components/AskSection';

const STORAGE_KEY = '@note_ai_notes';

export default function App() {
  const [activeSection, setActiveSection] = useState('notes');
  const [notes, setNotes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load notes from storage on app start
  useEffect(() => {
    loadNotes();
  }, []);

  // Save notes to storage whenever they change
  useEffect(() => {
    if (!isLoading) {
      saveNotes();
    }
  }, [notes, isLoading]);

  const loadNotes = async () => {
    try {
      const storedNotes = await AsyncStorage.getItem(STORAGE_KEY);
      if (storedNotes) {
        setNotes(JSON.parse(storedNotes));
      }
    } catch (error) {
      console.error('Error loading notes:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const saveNotes = async () => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    } catch (error) {
      console.error('Error saving notes:', error);
    }
  };

  const addNote = (newNote) => {
    setNotes(prevNotes => [...prevNotes, newNote]);
  };

  const updateNote = (id, updatedNote) => {
    setNotes(prevNotes => 
      prevNotes.map(note => note.id === id ? { ...note, ...updatedNote } : note)
    );
  };

  const deleteNote = (id) => {
    setNotes(prevNotes => prevNotes.filter(note => note.id !== id));
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      <Header 
        activeSection={activeSection} 
        onSectionChange={setActiveSection} 
      />
      <View style={styles.content}>
        {activeSection === 'notes' ? (
          <NotesSection 
            notes={notes}
            onAddNote={addNote}
            onUpdateNote={updateNote}
            onDeleteNote={deleteNote}
          />
        ) : (
          <AskSection notes={notes} />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0f',
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
});

