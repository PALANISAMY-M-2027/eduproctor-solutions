
import { GoogleGenAI, Type } from "@google/genai";
import { Student } from "../types";

// Always initialize GoogleGenAI with the current environment API key inside function calls
// to ensure the latest key is used and to follow best practices for dynamic environment variables.

export const predictPlacement = async (student: Student) => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const prompt = `
      Predict placement readiness for student: ${student.name}.
      Data: GPA ${student.academicRecords[student.academicRecords.length - 1]?.gpa || 'N/A'}, Skillrack Level ${student.skillrack.level}, Medals ${student.skillrack.medals}, Internships: ${student.internships.join(', ') || 'None'}.
      
      Return JSON: { "score": number (0-100), "status": string, "missingSkills": string[], "suggestedCompanies": string[] }
    `;
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
      config: { 
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.NUMBER },
            status: { type: Type.STRING },
            missingSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
            suggestedCompanies: { type: Type.ARRAY, items: { type: Type.STRING } }
          }
        }
      }
    });
    return JSON.parse(response.text || '{}');
  } catch (e) { 
    console.error("Gemini Prediction Error:", e);
    return null; 
  }
};

export const analyzeStudentGap = async (student: Student) => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const prompt = `Analyze performance gaps and provide tailored suggestions for: ${student.name}. GPA: ${student.academicRecords[student.academicRecords.length - 1]?.gpa || 'N/A'}. Skillrack Level: ${student.skillrack.level}. Attendance: ${JSON.stringify(student.attendance)}.`;
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
            weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
            suggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
          }
        }
      }
    });
    return JSON.parse(response.text || '{}');
  } catch (error) { 
    console.error("Gemini Analysis Error:", error);
    return null; 
  }
};

export const chatWithSystem = async (query: string, allData: any) => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    // Determine Persona based on context
    const isStudentView = !!allData.myProfile;
    const systemInstruction = isStudentView 
      ? "You are a Personal Academic Mentor. You ONLY have access to the logged-in student's data. NEVER mention other students. Be encouraging and focus on their specific GPA, skills, and attendance."
      : "You are an Admin/Teacher Assistant. You have access to the department's student records. Help analyze trends, find top performers, or summarize PTM logs.";

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Context: ${JSON.stringify(allData)}. User Query: ${query}`,
      config: {
        systemInstruction: systemInstruction
      }
    });
    return response.text;
  } catch (error) { 
    console.error("Gemini Chat Error:", error);
    return "Error processing query."; 
  }
};
