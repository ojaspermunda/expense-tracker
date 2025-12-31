# Note AI - Intelligent Note Memory App

A React Native mobile app that helps you organize notes by category and ask an AI assistant questions about your stored notes.

## Features

### 📝 Notes Section
- Create, edit, and delete notes
- Organize notes into categories:
  - 💰 **Finance** - Track money, budgets, expenses
  - 💼 **Work** - Professional notes and tasks
  - 👤 **Personal** - Personal information and reminders
  - 🏥 **Health** - Medical and health-related notes
  - 💡 **Ideas** - Creative ideas and inspiration
  - 📌 **Other** - Everything else

### 🤖 Ask AI Section
- Ask questions about your notes
- AI searches through notes by category and keywords
- Specifically handles money/amount queries in Finance notes
- Category-specific searches keep information organized
- Smart keyword matching to find relevant notes

## Why Categories Matter

The app separates notes into categories so the AI won't confuse different types of information. For example:
- Money amounts in Finance notes are kept separate from numbers in Work notes
- You can ask "How much money do I have in my budget?" and get only finance-related answers
- Categories help the AI understand context and provide accurate responses

## Setup Instructions

### Prerequisites
1. Install [Node.js](https://nodejs.org/) (v18 or later)
2. Install the Expo CLI:
   ```bash
   npm install -g expo-cli
   ```

### Installation

1. Navigate to the project directory:
   ```bash
   cd note-ai-app
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npx expo start
   ```

4. Run on your device:
   - **iOS**: Press `i` to open in iOS Simulator, or scan QR code with Expo Go app
   - **Android**: Press `a` to open in Android Emulator, or scan QR code with Expo Go app
   - **Web**: Press `w` to open in web browser

## Usage

### Adding Notes
1. Open the app and tap **📝 Notes** in the top right
2. Tap **+ Add Note** at the bottom
3. Select a category (Finance, Work, Personal, etc.)
4. Enter a title and content
5. Tap **Save**

### Asking Questions
1. Tap **🤖 Ask AI** in the top right
2. Type a question like:
   - "What finance notes do I have?"
   - "How much money is mentioned in my notes?"
   - "List all my notes"
   - "What are my work notes about?"
3. The AI will search your notes and provide relevant answers

### Tips for Best Results
- Use specific category names in your questions
- For money-related queries, put amounts in Finance notes
- Keep note titles descriptive
- Long-press a note to delete it

## Project Structure

```
note-ai-app/
├── App.js                 # Main app component
├── components/
│   ├── Header.js          # Navigation header
│   ├── NotesSection.js    # Notes management
│   └── AskSection.js      # AI Q&A interface
├── assets/                # App icons and images
├── package.json           # Dependencies
└── app.json              # Expo configuration
```

## Technologies Used

- **React Native** - Cross-platform mobile development
- **Expo** - Development tooling and build
- **AsyncStorage** - Persistent local storage

## Future Enhancements

- Integration with real AI APIs (OpenAI, Claude, etc.)
- Cloud sync for notes
- Voice input for questions
- Note sharing and export
- Search within notes
- Note attachments and images

---

Built with ❤️ using React Native and Expo

