import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Modal,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import VoiceButton from './VoiceButton';

// Simple UUID generator for React Native
const generateId = () => {
  return 'note_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
};

const CATEGORIES = [
  { id: 'finance', name: 'Finance', emoji: '💰', color: '#10b981' },
  { id: 'work', name: 'Work', emoji: '💼', color: '#3b82f6' },
  { id: 'personal', name: 'Personal', emoji: '👤', color: '#f59e0b' },
  { id: 'health', name: 'Health', emoji: '🏥', color: '#ef4444' },
  { id: 'ideas', name: 'Ideas', emoji: '💡', color: '#8b5cf6' },
  { id: 'other', name: 'Other', emoji: '📌', color: '#64748b' },
];

const NotesSection = ({ notes, onAddNote, onUpdateNote, onDeleteNote }) => {
  const [modalVisible, setModalVisible] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('other');

  const openNewNoteModal = () => {
    setEditingNote(null);
    setNoteTitle('');
    setNoteContent('');
    setSelectedCategory('other');
    setModalVisible(true);
  };

  const openEditNoteModal = (note) => {
    setEditingNote(note);
    setNoteTitle(note.title);
    setNoteContent(note.content);
    setSelectedCategory(note.category);
    setModalVisible(true);
  };

  const handleSaveNote = () => {
    if (!noteTitle.trim() || !noteContent.trim()) {
      Alert.alert('Error', 'Please fill in both title and content');
      return;
    }

    if (editingNote) {
      onUpdateNote(editingNote.id, {
        title: noteTitle.trim(),
        content: noteContent.trim(),
        category: selectedCategory,
        updatedAt: new Date().toISOString(),
      });
    } else {
      const newNote = {
        id: generateId(),
        title: noteTitle.trim(),
        content: noteContent.trim(),
        category: selectedCategory,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      onAddNote(newNote);
    }

    setModalVisible(false);
    setNoteTitle('');
    setNoteContent('');
    setSelectedCategory('other');
    setEditingNote(null);
  };

  const handleDeleteNote = (note) => {
    Alert.alert(
      'Delete Note',
      `Are you sure you want to delete "${note.title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => onDeleteNote(note.id) },
      ]
    );
  };

  const getCategoryInfo = (categoryId) => {
    return CATEGORIES.find(c => c.id === categoryId) || CATEGORIES[5];
  };

  const renderNoteItem = ({ item }) => {
    const category = getCategoryInfo(item.category);
    return (
      <TouchableOpacity
        style={[styles.noteCard, { borderLeftColor: category.color }]}
        onPress={() => openEditNoteModal(item)}
        onLongPress={() => handleDeleteNote(item)}
      >
        <View style={styles.noteHeader}>
          <View style={[styles.categoryBadge, { backgroundColor: category.color + '20' }]}>
            <Text style={styles.categoryEmoji}>{category.emoji}</Text>
            <Text style={[styles.categoryName, { color: category.color }]}>
              {category.name}
            </Text>
          </View>
        </View>
        <Text style={styles.noteTitle}>{item.title}</Text>
        <Text style={styles.noteContent} numberOfLines={3}>
          {item.content}
        </Text>
        <Text style={styles.noteDate}>
          {new Date(item.updatedAt).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          })}
        </Text>
      </TouchableOpacity>
    );
  };

  // Group notes by category
  const groupedNotes = CATEGORIES.map(category => ({
    ...category,
    notes: notes.filter(note => note.category === category.id),
  })).filter(group => group.notes.length > 0);

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.sectionTitle}>Your Notes</Text>
        <Text style={styles.noteCount}>{notes.length} notes</Text>
      </View>

      {notes.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyEmoji}>📝</Text>
          <Text style={styles.emptyTitle}>No notes yet</Text>
          <Text style={styles.emptyText}>
            Start adding notes for the AI to remember.{'\n'}
            Organize them by category to keep things clear!
          </Text>
        </View>
      ) : (
        <FlatList
          data={notes.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))}
          renderItem={renderNoteItem}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
        />
      )}

      <TouchableOpacity style={styles.addButton} onPress={openNewNoteModal}>
        <Text style={styles.addButtonText}>+ Add Note</Text>
      </TouchableOpacity>

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingNote ? 'Edit Note' : 'New Note'}
              </Text>
              <TouchableOpacity
                onPress={() => setModalVisible(false)}
                style={styles.closeButton}
              >
                <Text style={styles.closeButtonText}>✕</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.inputLabel}>Category</Text>
            <View style={styles.categoryGrid}>
              {CATEGORIES.map((category) => (
                <TouchableOpacity
                  key={category.id}
                  style={[
                    styles.categoryOption,
                    selectedCategory === category.id && {
                      borderColor: category.color,
                      backgroundColor: category.color + '15',
                    },
                  ]}
                  onPress={() => setSelectedCategory(category.id)}
                >
                  <Text style={styles.categoryOptionEmoji}>{category.emoji}</Text>
                  <Text style={[
                    styles.categoryOptionText,
                    selectedCategory === category.id && { color: category.color },
                  ]}>
                    {category.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.inputLabel}>Title</Text>
            <View style={styles.inputWithVoice}>
              <TextInput
                style={[styles.input, styles.inputFlex]}
                placeholder="Enter a title..."
                placeholderTextColor="#64748b"
                value={noteTitle}
                onChangeText={setNoteTitle}
              />
              <VoiceButton
                onTranscript={(text) => setNoteTitle(prev => prev + (prev ? ' ' : '') + text)}
                style={styles.voiceButtonContainer}
              />
            </View>

            <Text style={styles.inputLabel}>Content</Text>
            <View style={styles.contentInputWrapper}>
              <TextInput
                style={[styles.input, styles.contentInput]}
                placeholder="Write your note content..."
                placeholderTextColor="#64748b"
                value={noteContent}
                onChangeText={setNoteContent}
                multiline
                textAlignVertical="top"
              />
              <VoiceButton
                onTranscript={(text) => setNoteContent(prev => prev + (prev ? ' ' : '') + text)}
                style={styles.contentVoiceButton}
              />
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.saveButton}
                onPress={handleSaveNote}
              >
                <Text style={styles.saveButtonText}>
                  {editingNote ? 'Update' : 'Save'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 16,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#e2e8f0',
  },
  noteCount: {
    fontSize: 14,
    color: '#64748b',
    fontWeight: '500',
  },
  listContent: {
    paddingBottom: 100,
  },
  noteCard: {
    backgroundColor: '#1a1a2e',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderWidth: 1,
    borderColor: '#2a2a3e',
  },
  noteHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    gap: 4,
  },
  categoryEmoji: {
    fontSize: 12,
  },
  categoryName: {
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  noteTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#f1f5f9',
    marginBottom: 8,
  },
  noteContent: {
    fontSize: 14,
    color: '#94a3b8',
    lineHeight: 20,
    marginBottom: 12,
  },
  noteDate: {
    fontSize: 12,
    color: '#475569',
    fontWeight: '500',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyEmoji: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#e2e8f0',
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 15,
    color: '#64748b',
    textAlign: 'center',
    lineHeight: 24,
  },
  addButton: {
    position: 'absolute',
    bottom: 24,
    left: 0,
    right: 0,
    backgroundColor: '#7c3aed',
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    shadowColor: '#7c3aed',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 10,
  },
  addButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#12121a',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#e2e8f0',
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#1a1a2e',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    color: '#94a3b8',
    fontSize: 18,
    fontWeight: '600',
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#94a3b8',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 20,
  },
  categoryOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#2a2a3e',
    backgroundColor: '#1a1a2e',
    gap: 6,
  },
  categoryOptionEmoji: {
    fontSize: 14,
  },
  categoryOptionText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#94a3b8',
  },
  input: {
    backgroundColor: '#1a1a2e',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: '#e2e8f0',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#2a2a3e',
  },
  contentInput: {
    height: 140,
    paddingTop: 14,
    paddingRight: 56,
  },
  inputWithVoice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 16,
  },
  inputFlex: {
    flex: 1,
    marginBottom: 0,
  },
  voiceButtonContainer: {
    marginBottom: 0,
  },
  contentInputWrapper: {
    position: 'relative',
  },
  contentVoiceButton: {
    position: 'absolute',
    right: 8,
    bottom: 24,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    backgroundColor: '#1a1a2e',
    borderWidth: 1,
    borderColor: '#2a2a3e',
  },
  cancelButtonText: {
    color: '#94a3b8',
    fontSize: 16,
    fontWeight: '600',
  },
  saveButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    backgroundColor: '#7c3aed',
  },
  saveButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
});

export default NotesSection;

