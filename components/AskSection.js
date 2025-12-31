import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import VoiceButton from './VoiceButton';

const CATEGORIES = [
  { id: 'finance', name: 'Finance', emoji: '💰', color: '#10b981' },
  { id: 'work', name: 'Work', emoji: '💼', color: '#3b82f6' },
  { id: 'personal', name: 'Personal', emoji: '👤', color: '#f59e0b' },
  { id: 'health', name: 'Health', emoji: '🏥', color: '#ef4444' },
  { id: 'ideas', name: 'Ideas', emoji: '💡', color: '#8b5cf6' },
  { id: 'other', name: 'Other', emoji: '📌', color: '#64748b' },
];

const AskSection = ({ notes }) => {
  const [question, setQuestion] = useState('');
  const [conversation, setConversation] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const flatListRef = useRef(null);

  const getCategoryInfo = (categoryId) => {
    return CATEGORIES.find(c => c.id === categoryId) || CATEGORIES[5];
  };

  // AI response generation based on notes
  const generateAIResponse = (userQuestion) => {
    const questionLower = userQuestion.toLowerCase();
    
    // No notes available
    if (notes.length === 0) {
      return {
        text: "I don't have any notes to reference yet. Please add some notes in the Notes section first, and I'll be able to help you find information from them!",
        relevantNotes: [],
      };
    }

    // Find relevant notes based on keywords
    const relevantNotes = [];
    
    // Check each note for relevance
    notes.forEach(note => {
      const titleLower = note.title.toLowerCase();
      const contentLower = note.content.toLowerCase();
      const categoryInfo = getCategoryInfo(note.category);
      
      // Check if question mentions the category
      const categoryMatch = questionLower.includes(note.category) || 
                           questionLower.includes(categoryInfo.name.toLowerCase());
      
      // Check for keyword matches
      const questionWords = questionLower.split(/\s+/).filter(w => w.length > 2);
      const titleMatch = questionWords.some(word => titleLower.includes(word));
      const contentMatch = questionWords.some(word => contentLower.includes(word));
      
      if (categoryMatch || titleMatch || contentMatch) {
        relevantNotes.push({
          ...note,
          relevanceScore: (categoryMatch ? 3 : 0) + (titleMatch ? 2 : 0) + (contentMatch ? 1 : 0),
        });
      }
    });

    // Sort by relevance
    relevantNotes.sort((a, b) => b.relevanceScore - a.relevanceScore);

    // Handle specific question types
    
    // Money/amount questions - look specifically in finance category
    if (questionLower.match(/how much|amount|money|cost|price|budget|expense|income|salary|pay/)) {
      const financeNotes = notes.filter(n => n.category === 'finance');
      
      if (financeNotes.length > 0) {
        const amounts = [];
        financeNotes.forEach(note => {
          // Extract numbers with currency symbols or context
          const matches = note.content.match(/\$[\d,]+(?:\.\d{2})?|\d+(?:,\d{3})*(?:\.\d{2})?\s*(?:dollars?|usd|eur|€|£)?/gi);
          if (matches) {
            amounts.push({
              note: note,
              amounts: matches,
            });
          }
        });

        if (amounts.length > 0) {
          let response = "Based on your finance notes, I found the following amounts:\n\n";
          amounts.forEach(({ note, amounts: foundAmounts }) => {
            response += `📄 **${note.title}**\n`;
            response += `   Amounts: ${foundAmounts.join(', ')}\n`;
            response += `   Details: ${note.content.substring(0, 100)}${note.content.length > 100 ? '...' : ''}\n\n`;
          });
          return {
            text: response,
            relevantNotes: financeNotes,
          };
        }
      }

      // Look in other notes too
      const otherNotesWithAmounts = notes.filter(n => n.category !== 'finance' && n.content.match(/\$[\d,]+|\d+\s*(?:dollars?|usd)/i));
      if (otherNotesWithAmounts.length > 0) {
        return {
          text: `I found some amount references in your notes:\n\n${otherNotesWithAmounts.map(n => `• **${n.title}** (${getCategoryInfo(n.category).name}): ${n.content.substring(0, 150)}...`).join('\n\n')}`,
          relevantNotes: otherNotesWithAmounts,
        };
      }
    }

    // Category-specific questions
    const categoryMatch = CATEGORIES.find(c => 
      questionLower.includes(c.name.toLowerCase()) || questionLower.includes(c.id)
    );
    
    if (categoryMatch) {
      const categoryNotes = notes.filter(n => n.category === categoryMatch.id);
      if (categoryNotes.length > 0) {
        return {
          text: `Here's what I found in your ${categoryMatch.name} notes:\n\n${categoryNotes.map(n => `${categoryMatch.emoji} **${n.title}**\n${n.content}`).join('\n\n---\n\n')}`,
          relevantNotes: categoryNotes,
        };
      } else {
        return {
          text: `You don't have any notes in the ${categoryMatch.name} category yet. Add some ${categoryMatch.name.toLowerCase()} notes and I'll be able to help!`,
          relevantNotes: [],
        };
      }
    }

    // List all notes question
    if (questionLower.match(/list|all|show|what do i have|what notes|everything/)) {
      const grouped = CATEGORIES.map(cat => ({
        category: cat,
        notes: notes.filter(n => n.category === cat.id),
      })).filter(g => g.notes.length > 0);

      let response = "Here's a summary of all your notes:\n\n";
      grouped.forEach(({ category, notes: catNotes }) => {
        response += `${category.emoji} **${category.name}** (${catNotes.length})\n`;
        catNotes.forEach(n => {
          response += `   • ${n.title}\n`;
        });
        response += '\n';
      });
      response += `\nTotal: ${notes.length} notes across ${grouped.length} categories.`;
      
      return {
        text: response,
        relevantNotes: notes,
      };
    }

    // Search based on keywords
    if (relevantNotes.length > 0) {
      const topNotes = relevantNotes.slice(0, 3);
      return {
        text: `I found ${relevantNotes.length} relevant note(s) based on your question:\n\n${topNotes.map(n => {
          const cat = getCategoryInfo(n.category);
          return `${cat.emoji} **${n.title}** (${cat.name})\n${n.content}`;
        }).join('\n\n---\n\n')}${relevantNotes.length > 3 ? `\n\n...and ${relevantNotes.length - 3} more notes.` : ''}`,
        relevantNotes: topNotes,
      };
    }

    // No matches found
    return {
      text: `I couldn't find any notes matching your question. Try:\n\n• Being more specific\n• Mentioning a category (Finance, Work, Personal, etc.)\n• Asking about specific keywords from your notes\n\nYou currently have ${notes.length} notes. Would you like me to list them all?`,
      relevantNotes: [],
    };
  };

  const handleAsk = () => {
    if (!question.trim()) return;

    const userMessage = {
      id: Date.now().toString(),
      type: 'user',
      text: question.trim(),
      timestamp: new Date().toISOString(),
    };

    setConversation(prev => [...prev, userMessage]);
    setQuestion('');
    setIsLoading(true);

    // Simulate AI processing delay
    setTimeout(() => {
      const response = generateAIResponse(userMessage.text);
      
      const aiMessage = {
        id: (Date.now() + 1).toString(),
        type: 'ai',
        text: response.text,
        relevantNotes: response.relevantNotes,
        timestamp: new Date().toISOString(),
      };

      setConversation(prev => [...prev, aiMessage]);
      setIsLoading(false);
    }, 800);
  };

  const renderMessage = ({ item }) => {
    const isUser = item.type === 'user';
    
    return (
      <View style={[
        styles.messageContainer,
        isUser ? styles.userMessageContainer : styles.aiMessageContainer,
      ]}>
        {!isUser && (
          <View style={styles.aiAvatar}>
            <Text style={styles.aiAvatarText}>🤖</Text>
          </View>
        )}
        <View style={[
          styles.messageBubble,
          isUser ? styles.userBubble : styles.aiBubble,
        ]}>
          <Text style={[
            styles.messageText,
            isUser ? styles.userMessageText : styles.aiMessageText,
          ]}>
            {item.text}
          </Text>
          <Text style={[
            styles.messageTime,
            isUser ? styles.userMessageTime : styles.aiMessageTime,
          ]}>
            {new Date(item.timestamp).toLocaleTimeString('en-US', {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </Text>
        </View>
      </View>
    );
  };

  // Count notes by category for display
  const notesByCategoryCount = CATEGORIES.map(cat => ({
    ...cat,
    count: notes.filter(n => n.category === cat.id).length,
  })).filter(c => c.count > 0);

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
      keyboardVerticalOffset={100}
    >
      <View style={styles.headerRow}>
        <Text style={styles.sectionTitle}>Ask AI</Text>
        <Text style={styles.noteCount}>{notes.length} notes indexed</Text>
      </View>

      {/* Category overview */}
      {notesByCategoryCount.length > 0 && (
        <View style={styles.categoryOverview}>
          <Text style={styles.overviewLabel}>Available knowledge:</Text>
          <View style={styles.categoryChips}>
            {notesByCategoryCount.map(cat => (
              <View key={cat.id} style={[styles.categoryChip, { borderColor: cat.color }]}>
                <Text style={styles.chipText}>{cat.emoji} {cat.count}</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Conversation */}
      {conversation.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyEmoji}>🤖</Text>
          <Text style={styles.emptyTitle}>Ask me anything!</Text>
          <Text style={styles.emptyText}>
            I'll search through your notes and provide answers.{'\n'}
            Try asking about specific topics or categories.
          </Text>
          
          <View style={styles.suggestions}>
            <Text style={styles.suggestionsTitle}>Try asking:</Text>
            <TouchableOpacity 
              style={styles.suggestionChip}
              onPress={() => setQuestion("What finance notes do I have?")}
            >
              <Text style={styles.suggestionText}>💰 What finance notes do I have?</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.suggestionChip}
              onPress={() => setQuestion("List all my notes")}
            >
              <Text style={styles.suggestionText}>📋 List all my notes</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.suggestionChip}
              onPress={() => setQuestion("How much money is mentioned?")}
            >
              <Text style={styles.suggestionText}>💵 How much money is mentioned?</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <FlatList
          ref={flatListRef}
          data={conversation}
          renderItem={renderMessage}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.conversationList}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd()}
        />
      )}

      {isLoading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator color="#7c3aed" size="small" />
          <Text style={styles.loadingText}>Searching notes...</Text>
        </View>
      )}

      {/* Input area */}
      <View style={styles.inputContainer}>
        <VoiceButton
          onTranscript={(text) => setQuestion(prev => prev + (prev ? ' ' : '') + text)}
          disabled={isLoading}
        />
        <TextInput
          style={styles.input}
          placeholder="Ask about your notes..."
          placeholderTextColor="#64748b"
          value={question}
          onChangeText={setQuestion}
          multiline
          maxLength={500}
          onSubmitEditing={handleAsk}
        />
        <TouchableOpacity
          style={[styles.sendButton, !question.trim() && styles.sendButtonDisabled]}
          onPress={handleAsk}
          disabled={!question.trim() || isLoading}
        >
          <Text style={styles.sendButtonText}>→</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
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
    marginBottom: 12,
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
  categoryOverview: {
    marginBottom: 16,
  },
  overviewLabel: {
    fontSize: 12,
    color: '#64748b',
    marginBottom: 8,
    fontWeight: '500',
  },
  categoryChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 16,
    backgroundColor: '#1a1a2e',
    borderWidth: 1,
  },
  chipText: {
    fontSize: 12,
    color: '#e2e8f0',
    fontWeight: '500',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 30,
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
    marginBottom: 32,
  },
  suggestions: {
    width: '100%',
    gap: 10,
  },
  suggestionsTitle: {
    fontSize: 14,
    color: '#94a3b8',
    fontWeight: '600',
    marginBottom: 4,
  },
  suggestionChip: {
    backgroundColor: '#1a1a2e',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#2a2a3e',
  },
  suggestionText: {
    fontSize: 14,
    color: '#e2e8f0',
  },
  conversationList: {
    paddingBottom: 16,
  },
  messageContainer: {
    flexDirection: 'row',
    marginBottom: 16,
    alignItems: 'flex-end',
  },
  userMessageContainer: {
    justifyContent: 'flex-end',
  },
  aiMessageContainer: {
    justifyContent: 'flex-start',
  },
  aiAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#7c3aed',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  aiAvatarText: {
    fontSize: 16,
  },
  messageBubble: {
    maxWidth: '80%',
    padding: 14,
    borderRadius: 18,
  },
  userBubble: {
    backgroundColor: '#7c3aed',
    borderBottomRightRadius: 4,
  },
  aiBubble: {
    backgroundColor: '#1a1a2e',
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: '#2a2a3e',
  },
  messageText: {
    fontSize: 15,
    lineHeight: 22,
  },
  userMessageText: {
    color: '#ffffff',
  },
  aiMessageText: {
    color: '#e2e8f0',
  },
  messageTime: {
    fontSize: 10,
    marginTop: 6,
  },
  userMessageTime: {
    color: 'rgba(255,255,255,0.6)',
    textAlign: 'right',
  },
  aiMessageTime: {
    color: '#64748b',
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 8,
  },
  loadingText: {
    fontSize: 13,
    color: '#64748b',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingTop: 12,
    paddingBottom: Platform.OS === 'ios' ? 24 : 16,
    gap: 10,
  },
  input: {
    flex: 1,
    backgroundColor: '#1a1a2e',
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingVertical: 12,
    fontSize: 15,
    color: '#e2e8f0',
    maxHeight: 100,
    borderWidth: 1,
    borderColor: '#2a2a3e',
  },
  sendButton: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#7c3aed',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#7c3aed',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  sendButtonDisabled: {
    backgroundColor: '#2a2a3e',
    shadowOpacity: 0,
  },
  sendButtonText: {
    color: '#ffffff',
    fontSize: 22,
    fontWeight: '700',
  },
});

export default AskSection;

