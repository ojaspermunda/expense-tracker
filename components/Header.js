import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

const Header = ({ activeSection, onSectionChange }) => {
  return (
    <View style={styles.header}>
      <View style={styles.titleContainer}>
        <Text style={styles.title}>Note AI</Text>
        <Text style={styles.subtitle}>Your Intelligent Memory</Text>
      </View>
      
      <View style={styles.navContainer}>
        <TouchableOpacity
          style={[
            styles.navButton,
            activeSection === 'notes' && styles.navButtonActive
          ]}
          onPress={() => onSectionChange('notes')}
        >
          <Text style={[
            styles.navButtonText,
            activeSection === 'notes' && styles.navButtonTextActive
          ]}>
            📝 Notes
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[
            styles.navButton,
            activeSection === 'ask' && styles.navButtonActive
          ]}
          onPress={() => onSectionChange('ask')}
        >
          <Text style={[
            styles.navButtonText,
            activeSection === 'ask' && styles.navButtonTextActive
          ]}>
            🤖 Ask AI
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 16,
    backgroundColor: '#0a0a0f',
    borderBottomWidth: 1,
    borderBottomColor: '#1e1e2e',
  },
  titleContainer: {
    flex: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#e2e8f0',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 2,
    fontWeight: '500',
  },
  navContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  navButton: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#1a1a2e',
    borderWidth: 1,
    borderColor: '#2a2a3e',
  },
  navButtonActive: {
    backgroundColor: '#7c3aed',
    borderColor: '#8b5cf6',
    shadowColor: '#7c3aed',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  navButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#94a3b8',
  },
  navButtonTextActive: {
    color: '#ffffff',
  },
});

export default Header;

