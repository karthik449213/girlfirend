import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SYSTEM_PROMPT } from "./personality/systemPrompt";

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { getAIResponse } from './api/groq';

// Define the Message interface for TypeScript typing
interface Message {
  id: string;
  text: string;
  isSent: boolean; // true for sent messages, false for received
}

export default function ChatScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  // State for storing the list of messages
  const [messages, setMessages] = useState<Message[]>([
    // Initial welcome message from AI
    { id: '1', text: 'Hello! How are you today?', isSent: false },
  ]);

  // State for the input text
  const [inputText, setInputText] = useState('');

  // State for loading AI response
  const [isLoading, setIsLoading] = useState(false);

  // Ref for the FlatList to scroll to bottom after new messages
  const flatListRef = useRef<FlatList>(null);

  // Function to handle sending a message
  const sendMessage = async () => {
    if (inputText.trim() === '') {
      Alert.alert('Error', 'Please enter a message.');
      return;
    }

    // Create a new sent message
    const newMessage: Message = {
      id: Date.now().toString(),
      text: inputText.trim(),
      isSent: true,
    };

    // Add the sent message to the list
    setMessages((prevMessages) => [...prevMessages, newMessage]);

    // Clear the input
    setInputText('');

    // Set loading state
    setIsLoading(true);

    // Prepare messages for AI
    const conversationMessages = [
      { role: 'system', content: SYSTEM_PROMPT },
      ...messages.slice(1).map(msg => ({
        role: msg.isSent ? 'user' : 'assistant',
        content: msg.text,
      })),
      { role: 'user', content: newMessage.text },
    ];

    try {
      const aiResponse = await getAIResponse(conversationMessages);
      const aiReply: Message = {
        id: (Date.now() + 1).toString(),
        text: aiResponse,
        isSent: false,
      };
      setMessages((prevMessages) => [...prevMessages, aiReply]);
    } catch (error) {
      console.error('Error getting AI response:', error);
      const errorReply: Message = {
        id: (Date.now() + 1).toString(),
        text: 'Sorry, I couldn\'t respond right now. Please try again.',
        isSent: false,
      };
      setMessages((prevMessages) => [...prevMessages, errorReply]);
    } finally {
      setIsLoading(false);
    }
  };

  // Scroll to bottom whenever messages change
  useEffect(() => {
    if (flatListRef.current) {
      flatListRef.current.scrollToEnd({ animated: true });
    }
  }, [messages]);

  // Render each message item
  const renderMessage = ({ item }: { item: Message }) => (
    <ThemedView
      style={[
        styles.messageContainer,
        item.isSent ? styles.sentContainer : styles.receivedContainer,
      ]}
    >
      <ThemedText
        style={[
          styles.messageText,
          item.isSent ? styles.sentText : styles.receivedText,
        ]}
      >
        {item.text}
      </ThemedText>
    </ThemedView>
  );

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      {/* Header with back link */}
      <ThemedView style={styles.header}>
        <TouchableOpacity onPress={() => router.push('/')} style={styles.backLink}>
          <ThemedText type="link">← Back to Home</ThemedText>
        </TouchableOpacity>
        <ThemedText type="title" style={styles.title}>
          Chat
        </ThemedText>
      </ThemedView>

      {/* Messages list */}
      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={renderMessage}
        style={styles.messagesList}
        contentContainerStyle={styles.messagesContent}
        showsVerticalScrollIndicator={false}
      />

      {/* Input area */}
      <ThemedView style={[styles.inputContainer, { paddingBottom: insets.bottom + 10 }]}>
        <TextInput
          style={styles.textInput}
          value={inputText}
          onChangeText={setInputText}
          placeholder="Type a message..."
          placeholderTextColor="#888"
          multiline
          scrollEnabled={true}
          maxLength={900}
        />
        <TouchableOpacity style={styles.sendButton} onPress={sendMessage} disabled={isLoading}>
          <ThemedText style={styles.sendButtonText}>{isLoading ? '...' : 'Send'}</ThemedText>
        </TouchableOpacity>
      </ThemedView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 10,
  },
  backLink: {
    marginRight: 20,
  },
  title: {
    flex: 1,
    textAlign: 'center',
  },
  messagesList: {
    flex: 1,
    paddingHorizontal: 10,
  },
  messagesContent: {
    paddingVertical: 10,
  },
  messageContainer: {
    maxWidth: '80%',
    marginVertical: 5,
    padding: 10,
    borderRadius: 10,
  },
  sentContainer: {
    alignSelf: 'flex-end',
    backgroundColor: '#007AFF', // Blue for sent messages
  },
  receivedContainer: {
    alignSelf: 'flex-start',
    backgroundColor: '#E5E5EA', // Light gray for received messages
  },
  messageText: {
    fontSize: 16,
  },
  sentText: {
    color: '#FFFFFF', // White text for sent messages
  },
  receivedText: {
    color: '#000000', // Black text for received messages
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#E5E5EA',
  },
  textInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#CCCCCC',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 10,
    marginRight: 10,
    maxHeight: 100,
    fontSize: 16,
  },
  sendButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  sendButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
