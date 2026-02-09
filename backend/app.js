const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 4000;

// CORS Configuration
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:5173', 'http://localhost:3001'],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}));

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Simple auth middleware
const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.substring(7);
    req.user = {
      id: 'user_123',
      name: 'Test User',
      email: 'test@example.com',
      token: token
    };
    next();
  } else {
    return res.status(401).json({ message: 'Unauthorized - Token required' });
  }
};

// Health check route
app.get('/', (req, res) => {
  res.json({
    message: 'PrepZen AI Backend is running!',
    status: 'success',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// Auth Routes
app.post('/api/auth/register', (req, res) => {
  const { name, email, password } = req.body;

  console.log('📝 Registration attempt:', { name, email });

  // Basic validation
  if (!name || !email || !password) {
    return res.status(400).json({
      message: 'Name, email, and password are required'
    });
  }

  if (password.length < 6) {
    return res.status(400).json({
      message: 'Password must be at least 6 characters long'
    });
  }

  // Mock successful registration
  const userData = {
    _id: `user_${Date.now()}`,
    name: name,
    email: email,
    profileImageUrl: null,
    token: `token_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  };

  console.log('✅ User registered successfully:', userData.name);

  res.status(201).json(userData);
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;

  console.log('🔐 Login attempt:', { email });

  // Basic validation
  if (!email || !password) {
    return res.status(400).json({
      message: 'Email and password are required'
    });
  }

  // Mock successful login (accept any valid email/password)
  const userData = {
    _id: 'user_123',
    name: 'Test User',
    email: email,
    profileImageUrl: null,
    token: `token_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  };

  console.log('✅ User logged in successfully:', userData.email);

  res.status(200).json(userData);
});

app.get('/api/auth/profile', authMiddleware, (req, res) => {
  console.log('👤 Profile requested');

  res.json({
    _id: req.user.id,
    name: req.user.name,
    email: req.user.email,
    profileImageUrl: null
  });
});

// Session Routes
app.get('/api/sessions/my-sessions', authMiddleware, (req, res) => {
  console.log('📚 Sessions requested');

  const mockSessions = [
    {
      _id: 'session_1',
      title: 'React Developer Interview',
      topic: 'React',
      difficulty: 'intermediate',
      role: 'Frontend Developer',
      topicsToFocus: 'React Hooks, State Management, Component Lifecycle',
      experience: '2-3',
      description: 'Comprehensive React interview preparation covering hooks, state management, and best practices.',
      questionCount: 8,
      questions: [],
      createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
    },
    {
      _id: 'session_2',
      title: 'JavaScript Fundamentals',
      topic: 'JavaScript',
      difficulty: 'beginner',
      role: 'Web Developer',
      topicsToFocus: 'ES6, Promises, Closures, DOM Manipulation',
      experience: '1-2',
      description: 'Essential JavaScript concepts every developer should master.',
      questionCount: 6,
      questions: [],
      createdAt: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString()
    },
    {
      _id: 'session_3',
      title: 'Node.js Backend Development',
      topic: 'Node.js',
      difficulty: 'advanced',
      role: 'Backend Developer',
      topicsToFocus: 'Express, APIs, Database Integration, Authentication',
      experience: '3-5',
      description: 'Advanced Node.js concepts for backend development roles.',
      questionCount: 10,
      questions: [],
      createdAt: new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString()
    }
  ];

  res.json({ sessions: mockSessions });
});

app.get('/api/sessions/:id', authMiddleware, (req, res) => {
  const sessionId = req.params.id;
  console.log('📖 Session details requested:', sessionId);

  const mockSession = {
    _id: sessionId,
    userId: req.user.id,
    title: 'Sample Interview Session',
    topic: 'React',
    difficulty: 'intermediate',
    role: 'Frontend Developer',
    topicsToFocus: 'React, JavaScript, CSS',
    experience: '2-3',
    description: 'Comprehensive interview preparation session',
    questionCount: 5,
    questions: [
      {
        _id: 'q1',
        question: 'What is React and how does it work?',
        difficulty: 'beginner',
        isPinned: false,
        note: '',
        explanation: 'React is a JavaScript library for building user interfaces...'
      },
      {
        _id: 'q2',
        question: 'Explain the concept of virtual DOM in React.',
        difficulty: 'intermediate',
        isPinned: true,
        note: 'Important concept for performance optimization',
        explanation: 'The virtual DOM is a programming concept where a virtual representation...'
      },
      {
        _id: 'q3',
        question: 'How do you manage state in a large React application?',
        difficulty: 'advanced',
        isPinned: false,
        note: '',
        explanation: 'State management in large applications can be handled through...'
      },
      {
        _id: 'q4',
        question: 'What are React hooks and why are they useful?',
        difficulty: 'intermediate',
        isPinned: false,
        note: 'Practice with useState, useEffect, useContext',
        explanation: 'React hooks are functions that let you use state and lifecycle features...'
      },
      {
        _id: 'q5',
        question: 'How would you optimize a React application for performance?',
        difficulty: 'advanced',
        isPinned: true,
        note: 'Key topic for senior roles',
        explanation: 'React performance optimization involves several techniques...'
      }
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  res.json(mockSession);
});

app.post('/api/sessions/create', authMiddleware, (req, res) => {
  console.log('➕ Create session request:', req.body);

  const newSession = {
    _id: `session_${Date.now()}`,
    userId: req.user.id,
    title: req.body.title || 'New Interview Session',
    topic: req.body.topic || 'General',
    difficulty: req.body.difficulty || 'intermediate',
    role: req.body.role || 'Developer',
    topicsToFocus: req.body.topicsToFocus || 'Various programming concepts',
    experience: req.body.experience || '1-3',
    description: req.body.description || 'Interview preparation session',
    questionCount: parseInt(req.body.questionCount) || 5,
    questions: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  console.log('✅ Session created:', newSession.title);

  res.status(201).json({ session: newSession });
});

app.delete('/api/sessions/:id', authMiddleware, (req, res) => {
  const sessionId = req.params.id;
  console.log('🗑️ Delete session:', sessionId);

  res.json({
    message: 'Session deleted successfully',
    sessionId: sessionId
  });
});

// AI Routes
app.post('/api/ai/generate-questions', authMiddleware, (req, res) => {
  const { topic, difficulty, count } = req.body;
  console.log('🤖 Generate questions:', { topic, difficulty, count });

  const mockQuestions = [
    {
      id: 'gen_q1',
      question: `What are the core concepts of ${topic || 'this technology'}?`,
      difficulty: difficulty || 'beginner',
      category: topic || 'general'
    },
    {
      id: 'gen_q2',
      question: `How would you implement a complex feature using ${topic || 'this technology'}?`,
      difficulty: difficulty || 'intermediate',
      category: topic || 'general'
    },
    {
      id: 'gen_q3',
      question: `What are the best practices and common pitfalls when working with ${topic || 'this technology'}?`,
      difficulty: difficulty || 'advanced',
      category: topic || 'general'
    }
  ];

  console.log('✅ Questions generated');

  res.json({
    message: 'Questions generated successfully',
    questions: mockQuestions,
    success: true
  });
});

app.post('/api/ai/generate-explanation', authMiddleware, (req, res) => {
  const { concept, question } = req.body;
  console.log('💡 Generate explanation for:', concept || question);

  const mockExplanation = `
**Detailed Explanation: ${concept || question}**

This is a comprehensive explanation that would cover:

1. **Definition and Overview**
   - Basic understanding of the concept
   - Key terminology and vocabulary
   - How it fits into the broader context

2. **Core Principles**
   - Fundamental principles that govern this concept
   - Why it works the way it does
   - Important rules and patterns to remember

3. **Practical Examples**
   - Real-world applications
   - Code examples (where applicable)
   - Common use cases and scenarios

4. **Best Practices**
   - Industry-standard approaches
   - Common patterns and methodologies
   - Things to do and avoid

5. **Advanced Considerations**
   - Edge cases and special scenarios
   - Performance implications
   - Scaling and optimization considerations

This explanation would normally be generated by AI to provide you with a thorough understanding of the concept.
  `;

  console.log('✅ Explanation generated');

  res.json({
    message: 'Explanation generated successfully',
    explanation: mockExplanation.trim(),
    success: true
  });
});

// Question Management Routes
app.post('/api/questions/add', authMiddleware, (req, res) => {
  console.log('➕ Add question:', req.body);

  const newQuestion = {
    _id: `question_${Date.now()}`,
    question: req.body.question || 'New question',
    difficulty: req.body.difficulty || 'intermediate',
    isPinned: false,
    note: ''
  };

  res.json({
    message: 'Question added successfully',
    question: newQuestion,
    success: true
  });
});

app.post('/api/questions/:id/pin', authMiddleware, (req, res) => {
  const questionId = req.params.id;
  console.log('📌 Toggle pin for question:', questionId);

  res.json({
    message: 'Question pin status updated',
    questionId: questionId,
    isPinned: !req.body.isPinned,
    success: true
  });
});

app.put('/api/questions/:id/note', authMiddleware, (req, res) => {
  const questionId = req.params.id;
  console.log('📝 Update note for question:', questionId);

  res.json({
    message: 'Question note updated successfully',
    questionId: questionId,
    note: req.body.note || '',
    success: true
  });
});

// File upload mock route
app.post('/api/auth/upload-image', (req, res) => {
  console.log('🖼️ Image upload (mock)');

  // Mock image URL
  const mockImageUrl = `https://ui-avatars.com/api/?name=User&size=150&background=007bff&color=ffffff`;

  res.json({
    imageUrl: mockImageUrl,
    message: 'Image uploaded successfully'
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('❌ Server Error:', err);
  res.status(500).json({
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
  });
});

// 404 handler
app.use('*', (req, res) => {
  console.log('❓ Route not found:', req.method, req.originalUrl);
  res.status(404).json({
    message: 'Route not found',
    path: req.originalUrl,
    method: req.method
  });
});

// Start server
const server = app.listen(PORT, '0.0.0.0', () => {
  console.log('\n🚀 PrepZen AI Backend Server Started!');
  console.log('==========================================');
  console.log(`📍 Server running on: http://localhost:${PORT}`);
  console.log(`🌐 API Base URL: http://localhost:${PORT}/api`);
  console.log(`📊 Health Check: http://localhost:${PORT}/`);
  console.log('\n📋 Available Endpoints:');
  console.log('   POST /api/auth/register     - User registration');
  console.log('   POST /api/auth/login        - User login');
  console.log('   GET  /api/auth/profile      - Get user profile');
  console.log('   GET  /api/sessions/my-sessions - Get user sessions');
  console.log('   POST /api/sessions/create   - Create new session');
  console.log('   GET  /api/sessions/:id      - Get session details');
  console.log('   DELETE /api/sessions/:id    - Delete session');
  console.log('   POST /api/ai/generate-questions - Generate questions');
  console.log('   POST /api/ai/generate-explanation - Generate explanations');
  console.log('\n✅ Ready to accept connections!');
  console.log('==========================================\n');
});

// Graceful shutdown
const gracefulShutdown = () => {
  console.log('\n🛑 Received shutdown signal...');
  server.close(() => {
    console.log('✅ Server closed gracefully');
    process.exit(0);
  });
};

process.on('SIGINT', gracefulShutdown);
process.on('SIGTERM', gracefulShutdown);

module.exports = app;
