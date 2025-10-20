import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, Menu, X } from 'lucide-react';

const Chatbot = () => {
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: "হ্যালো! আমি আপনার AquaFarm সহকারী। আমি পানির মান ব্যবস্থাপনা, মাছ চাষের পরামর্শ এবং ইংরেজি ও বাংলা উভয় ভাষায় প্রশ্নের উত্তর দিতে পারি। আজ আমি আপনাকে কীভাবে সহায়তা করতে পারি?",
      sender: 'bot',
      timestamp: new Date()
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  const GEMINI_API_KEY = "AIzaSyBj6993PbZlN0R71TRJaUPNHOOOWZ_N_FU";
  const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent`;

  const systemContext = `You are an expert aquaculture and fish farming assistant with deep knowledge about water quality management and fish farming practices. You are bilingual and can communicate in both English and Bangla.

IMPORTANT: Always respond in the same language as the user's query. If the user asks in Bangla, respond in Bangla. If in English, respond in English.

Key knowledge areas:

WATER QUALITY PARAMETERS:
- pH: Optimal range 6.5-8.5 for most freshwater fish
- TDS (Total Dissolved Solids): Optimal 200-400 ppm
- Temperature: 22-28°C for tropical fish
- Dissolved Oxygen: >5 mg/L, optimal 5-8 mg/L
- Ammonia: <0.1 mg/L (toxic above this level)
- Nitrite: <0.1 mg/L
- Turbidity: <10 NTU for clear water
- Alkalinity: 50-150 mg/L as CaCO3

FISH SPECIES EXPERTISE:
- Tilapia: pH 6.5-8.5, Temp 25-30°C, DO >4 mg/L
- Carp: pH 6.5-8.5, Temp 20-28°C, DO >5 mg/L
- Catfish: pH 6.5-8.0, Temp 24-30°C, DO >3 mg/L
- Shrimp: pH 7.5-8.5, Temp 28-32°C, DO >4 mg/L

FARMING BEST PRACTICES:
- Feeding: 2-3 times daily, 2-3% of body weight
- Stocking density: Adjust based on species and system type
- Water management: Regular testing and 10-30% weekly water exchange
- Aeration: Essential for maintaining oxygen levels

PROBLEM SOLVING:
Provide practical, actionable advice with specific numbers and ranges.
Focus on preventive measures and sustainable practices.
When discussing issues, offer clear step-by-step solutions.

Be conversational, helpful, and focused on the needs of fish farmers.`;

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  }, [inputMessage]);

  const callGeminiAPI = async (userMessage) => {
    if (!GEMINI_API_KEY) {
      throw new Error('Gemini API key not configured');
    }

    try {
      const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `${systemContext}\n\nUser Question: ${userMessage}`
                }
              ]
            }
          ],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 500,
            topP: 0.8,
            topK: 40
          }
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Gemini API error: ${errorData.error?.message || response.statusText}`);
      }

      const data = await response.json();
      
      if (data.candidates && data.candidates[0] && data.candidates[0].content) {
        return data.candidates[0].content.parts[0].text;
      } else {
        throw new Error('Invalid response format from Gemini API');
      }
    } catch (error) {
      console.error('Gemini API error:', error);
      throw error;
    }
  };

  const getFallbackResponse = (userMessage) => {
    const lowerMessage = userMessage.toLowerCase();
    const hasBangla = /[\u0980-\u09FF]/.test(userMessage);
    
    if (lowerMessage.includes('ph') || lowerMessage.includes('পিএইচ')) {
      return hasBangla 
        ? "পিএইচ মাত্রা ৬.৫-৮.৫ এর মধ্যে রাখা উচিত। বেশিরভাগ মিঠা পানির মাছের জন্য এটি সর্বোত্তম পরিসর। পিএইচ কম হলে চুনের পানি ব্যবহার করুন, বেশি হলে পিট মস বা CO2 ইনজেকশন ব্যবহার করতে পারেন।"
        : "pH should be maintained between 6.5-8.5. This is the optimal range for most freshwater fish. If pH is low, use lime water. If pH is high, use peat moss or CO2 injection.";
    }
    
    if (lowerMessage.includes('temperature') || lowerMessage.includes('তাপমাত্রা')) {
      return hasBangla
        ? "ক্রান্তীয় মাছের জন্য পানির তাপমাত্রা ২২-২৮°C রাখুন। তাপমাত্রা কম হলে হিটার ব্যবহার করুন, বেশি হলে শেড দিয়ে ছায়া তৈরি করুন বা পানির প্রবাহ বাড়ান।"
        : "Water temperature should be 22-28°C for tropical fish. Use heaters if temperature is low, provide shade or increase water flow if temperature is high.";
    }
    
    if (lowerMessage.includes('oxygen') || lowerMessage.includes('অক্সিজেন')) {
      return hasBangla
        ? "দ্রবীভূত অক্সিজেন ৫ mg/L-এর বেশি রাখুন। অক্সিজেন কম হলে এয়ার পাম্প বাড়ান, পানির চলাচল উন্নত করুন বা স্টকিং ঘনত্ব কম করুন।"
        : "Maintain dissolved oxygen above 5 mg/L. Increase air pumps, improve water circulation, or reduce stocking density if oxygen is low.";
    }
    
    if (lowerMessage.includes('ammonia') || lowerMessage.includes('অ্যামোনিয়া')) {
      return hasBangla
        ? "অ্যামোনিয়া মাত্রা ০.১ mg/L-এর নিচে রাখুন। অ্যামোনিয়া বেশি হলে পানি পরিবর্তন বাড়ান, বায়োফিল্টার চেক করুন, খাবার কম দিন এবং অতিরিক্ত মাছ সরিয়ে ফেলুন।"
        : "Keep ammonia levels below 0.1 mg/L. Increase water changes, check biofilter, reduce feeding, and remove excess fish if ammonia is high.";
    }

    if (lowerMessage.includes('tds') || lowerMessage.includes('মোট দ্রবীভূত কঠিন')) {
      return hasBangla
        ? "মোট দ্রবীভূত কঠিন পদার্থ ২০০-৪০০ ppm রাখা উচিত। TDS বেশি হলে পানি পরিবর্তন করুন, কম হলে খনিজ সম্পূরক যোগ করুন।"
        : "Total Dissolved Solids should be 200-400 ppm. Perform water changes if TDS is high, add mineral supplements if TDS is low.";
    }

    const fallbackResponses = {
      en: [
        "I'm your aquaculture assistant! I can help with water quality, fish health, feeding practices, and common farming issues. What specific aspect would you like to know about?",
        "As an expert in fish farming, I can provide advice on pH, temperature, oxygen levels, ammonia control, and best practices for aquaculture. How can I assist you today?",
        "Welcome to your fish farming assistant! I specialize in water quality management, species-specific requirements, and sustainable aquaculture practices. What's your question?"
      ],
      bn: [
        "আমি আপনার একুয়াকালচার সহকারী! আমি পানি মান, মাছের স্বাস্থ্য, খাওয়ানোর পদ্ধতি এবং সাধারণ চাষের সমস্যায় সাহায্য করতে পারি। আপনি কোন নির্দিষ্ট বিষয় জানতে চান?",
        "মাছ চাষের বিশেষজ্ঞ হিসাবে, আমি পিএইচ, তাপমাত্রা, অক্সিজেন মাত্রা, অ্যামোনিয়া নিয়ন্ত্রণ এবং একুয়াকালচারের সেরা অনুশীলন সম্পর্কে পরামর্শ দিতে পারি। আজ আমি আপনাকে কীভাবে সাহায্য করতে পারি?",
        "আপনার মাছ চাষ সহকারীতে স্বাগতম! আমি পানি মান ব্যবস্থাপনা, প্রজাতি-নির্দিষ্ট প্রয়োজনীয়তা এবং টেকসই একুয়াকালচার অনুশীলনে বিশেষজ্ঞ। আপনার প্রশ্ন কি?"
      ]
    };

    const responses = hasBangla ? fallbackResponses.bn : fallbackResponses.en;
    return responses[Math.floor(Math.random() * responses.length)];
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage = {
      id: Date.now(),
      text: inputMessage,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);

    try {
      let aiResponse;
      
      if (GEMINI_API_KEY) {
        aiResponse = await callGeminiAPI(inputMessage);
      } else {
        aiResponse = getFallbackResponse(inputMessage);
      }
      
      const botMessage = {
        id: Date.now() + 1,
        text: aiResponse,
        sender: 'bot',
        timestamp: new Date()
      };

      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      console.error('Error getting AI response:', error);
      
      let errorText = "I'm having trouble connecting right now. ";
      
      if (error.message.includes('API key not configured')) {
        errorText += "The Gemini API key is not configured. Using local knowledge base instead.";
      } else if (error.message.includes('API key')) {
        errorText += "There might be an issue with the API key configuration.";
      } else {
        errorText += "Please check your internet connection and try again.";
      }
      
      const errorMessage = {
        id: Date.now() + 1,
        text: errorText,
        sender: 'bot',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const quickQuestions = [
    { en: "What is optimal pH for tilapia?", bn: "তিলাপিয়ার জন্য সর্বোত্তম pH কত?" },
    { en: "How to control ammonia levels?", bn: "অ্যামোনিয়া মাত্রা কীভাবে নিয়ন্ত্রণ করবেন?" },
    { en: "Best feeding schedule for carp?", bn: "কার্পের জন্য সেরা খাওয়ানোর সময়সূচী?" },
    { en: "Water temperature for shrimp?", bn: "চিংড়ি চাষের জন্য পানির তাপমাত্রা?" }
  ];

  const handleNewChat = () => {
    setMessages([
      {
        id: 1,
        text: "Hello! I'm your AquaFarm Assistant. I can help with water quality management, fish farming advice, and answer questions in both English and Bangla. How can I assist you today?",
        sender: 'bot',
        timestamp: new Date()
      }
    ]);
    setShowMenu(false);
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50">

      {/* Messages Container */}
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="space-y-6">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`flex items-start space-x-2 max-w-[85%] md:max-w-[75%] ${
                  message.sender === 'user' ? 'flex-row-reverse space-x-reverse' : ''
                }`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                    message.sender === 'bot' ? 'bg-green-100' : 'bg-gray-200'
                  }`}>
                    {message.sender === 'bot' ? (
                      <Bot className="w-5 h-5 text-green-600" />
                    ) : (
                      <div className="w-5 h-5 rounded-full bg-gray-400" />
                    )}
                  </div>
                  <div className={`rounded-2xl px-4 py-3 ${
                    message.sender === 'user'
                      ? 'bg-green-600 text-white'
                      : 'bg-white border border-gray-200'
                  }`}>
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.text}</p>
                    <p className={`text-xs mt-1 ${
                      message.sender === 'user' ? 'text-green-100' : 'text-gray-400'
                    }`}>
                      {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex justify-start">
                <div className="flex items-start space-x-2">
                  <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                    <Bot className="w-5 h-5 text-green-600" />
                  </div>
                  <div className="bg-white border border-gray-200 rounded-2xl px-4 py-3">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </div>
      </main>

      {/* Quick Questions */}
      {messages.length <= 2 && (
        <div className="border-t border-gray-200 bg-white">
          <div className="max-w-4xl mx-auto px-4 py-4">
            <p className="text-xs text-gray-500 mb-3">Quick questions:</p>
            <div className="flex flex-wrap gap-2">
              {quickQuestions.map((question, index) => (
                <button
                  key={index}
                  onClick={() => setInputMessage(question.en)}
                  className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-full transition-colors border border-gray-200"
                >
                  {question.en}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Input Area */}
      <footer className="bg-white border-t border-gray-200 sticky bottom-0">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-end space-x-2">
            <div className="flex-1 relative">
              <textarea
                ref={textareaRef}
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask about water quality, fish health, or farming practices..."
                className="w-full border border-gray-300 rounded-2xl px-4 py-3 pr-12 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent max-h-32"
                rows="1"
                style={{ minHeight: '48px' }}
              />
            </div>
            <button
              onClick={handleSendMessage}
              disabled={!inputMessage.trim() || isLoading}
              className="w-12 h-12 bg-green-600 hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-full transition-colors flex items-center justify-center flex-shrink-0"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Chatbot;