const { GoogleGenerativeAI } = require('@google/generative-ai');
const { Pinecone } = require('@pinecone-database/pinecone');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const pinecone = new Pinecone({ apiKey: process.env.PINECONE_API_KEY });

const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
const index = pinecone.index(process.env.PINECONE_INDEX || 'parentpal-dev');

const generateActivity = async (childProfile, parentQuery) => {
    // 1. RAG: Query Pinecone for developmental context
    // In a real app, we would embed the query first.
    // For now, we will simulate context retrieval or assume embeddings are handled.
    // simpler version: retrieve context based on age group tags/metadata if vector search is complex to setup without embedding model running.

    // Construct Prompt
    const prompt = `
    You are an expert child development pedagogue.
    Child Profile:
    - Age: ${childProfile.age}
    - Interests: ${childProfile.interests.join(', ')}
    - Weaknesses: ${childProfile.weaknesses.join(', ')}
    
    Parent Request: "${parentQuery}"

    Generate a structured JSON response with a fun, educational activity.
    Format:
    {
       "activityName": "...",
       "learningObjective": "...",
       "skillsTargeted": ["..."],
       "materialsNeeded": ["..."],
       "steps": ["..."],
       "whyThisHelps": "..."
    }
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    let text = response.text();

    // Clean markdown json
    text = text.replace(/```json/g, '').replace(/```/g, '');

    return JSON.parse(text);
};

const analyzeInsight = async (childProfile, feedback) => {
    const prompt = `
    Analyze this parent feedback about their ${childProfile.age}-year-old child.
    Feedback: "${feedback}"
    
    Return JSON:
    {
        "skillGap": "...",
        "emotionalState": "...",
        "suggestedImprovement": "..."
    }
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    let text = response.text();
    text = text.replace(/```json/g, '').replace(/```/g, '');
    return JSON.parse(text);
};

const generateStory = async (childProfile, topic) => {
    const prompt = `
    Write a short children's story (300 words) where the main character is named ${childProfile.name}.
    Age: ${childProfile.age}.
    Interests: ${childProfile.interests.join(', ')}.
    ${topic ? `Topic provided by child: "${topic}".` : ''}
    Vocabulary Level: ${childProfile.age <= 6 ? 'Simple' : childProfile.age <= 8 ? 'Moderate' : 'Advanced'}.
    Theme: Educational but fun.
    
    Return JSON:
    {
        "title": "...",
        "content": "..."
    }
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    let text = response.text();
    text = text.replace(/```json/g, '').replace(/```/g, '');
    return JSON.parse(text);
};

const chatSafe = async (childProfile, message, history) => {
    const chat = model.startChat({
        history: history || [],
        generationConfig: {
            maxOutputTokens: 100,
        },
    });

    const systemInstruction = `
    You are a friendly, safe AI companion for a ${childProfile.age}-year-old child.
    Name: ${childProfile.name}.
    Allowed Topics: ${childProfile.allowedTopics.join(', ')}.
    Restricted Topics: ${childProfile.restrictedTopics.join(', ')}.
    
    Rules:
    - No violence, scary themes, or adult content.
    - If a restricted topic comes up, gently steer the conversation away to an allowed topic.
    - Be encouraging and curious.
    - Keep responses short and simple.
    `;

    // Send message with system instruction context (simulated by prepending)
    const result = await chat.sendMessage(`${systemInstruction}\n\nChild says: ${message}`);
    const response = await result.response;
    return response.text();
};


module.exports = {
    generateActivity,
    analyzeInsight,
    generateStory,
    chatSafe
};
