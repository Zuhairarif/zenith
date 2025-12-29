
import { GoogleGenAI, Type, Modality } from "@google/genai";
import { Task, Priority, Employee, UserPsychology, EisenhowerCategory } from "./types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Transcribes audio and extracts actionable goals/intents.
 */
export const processAudioCommand = async (audioBase64: string, mimeType: string): Promise<string> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: {
      parts: [
        { inlineData: { data: audioBase64, mimeType } },
        { text: "Transcribe this audio. If it contains a goal like 'Schedule session after lunch' or 'Summarize my list', interpret the intent and respond conversationally like a professional executive assistant. Keep it concise." }
      ]
    }
  });
  return response.text || "I couldn't process the audio command.";
};

/**
 * Converts text response to speech.
 */
export const speakResponse = async (text: string): Promise<AudioBuffer> => {
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text: `Say this naturally: ${text}` }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: 'Kore' },
        },
      },
    },
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (!base64Audio) throw new Error("Audio generation failed");

  const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
  return decodeAudioData(decodeBase64(base64Audio), audioContext, 24000, 1);
};

function decodeBase64(base64: string) {
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(data: Uint8Array, ctx: AudioContext, sampleRate: number, numChannels: number): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

/**
 * Breaks a high-level task into 5-minute subtasks.
 */
export const decomposeTask = async (task: Task): Promise<string[]> => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Break this task into 5-minute actionable micro-steps. 
    Task: ${task.title}
    Description: ${task.description || 'None'}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: { type: Type.STRING }
      }
    }
  });
  return JSON.parse(response.text || '[]');
};

/**
 * Automatically sorts tasks into Eisenhower categories based on Psychology.
 */
export const categorizeTasksPsychologically = async (tasks: Task[], psych: UserPsychology): Promise<Task[]> => {
  if (tasks.length === 0) return [];
  const response = await ai.models.generateContent({
    model: "gemini-3-pro-preview",
    contents: `Based on the user's Ikigai profile and core ambition/fear, re-categorize these tasks into the Eisenhower Matrix.
    Profile: ${JSON.stringify(psych)}
    Tasks: ${JSON.stringify(tasks.map(t => ({ id: t.id, title: t.title })))}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            category: { type: Type.STRING, enum: Object.values(EisenhowerCategory) },
            alignmentScore: { type: Type.NUMBER },
            whyDescription: { type: Type.STRING }
          },
          required: ["id", "category", "alignmentScore", "whyDescription"]
        }
      }
    }
  });
  
  const results = JSON.parse(response.text || '[]');
  return tasks.map(t => {
    const update = results.find((r: any) => r.id === t.id);
    return update ? { ...t, ...update } : t;
  });
};

/**
 * Generates a visceral motivational nudge (positive or negative).
 */
export const getMotivationalNudge = async (task: Task, psych: UserPsychology, type: 'fear' | 'growth'): Promise<string> => {
  const prompt = type === 'fear' 
    ? `Generate a short, brutal 'Negative Motivation' nudge for this stalled task: "${task.title}". Focus on the core fear: ${psych.coreFear}. Explain how failure here leads to that fear.`
    : `Generate an inspiring, legacy-focused nudge for this task: "${task.title}". Connect it to their ambition: ${psych.coreAmbition}.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
  });
  return response.text || "The time to move is now.";
};

/**
 * Builds a project plan and recommends best workforce based on psychology.
 */
export const generateProjectRoadmap = async (requirements: string, employees: Employee[]): Promise<{ tasks: any[] }> => {
  const response = await ai.models.generateContent({
    model: "gemini-3-pro-preview",
    contents: `Build a project plan from these requirements and assign to the available team. Match employees based on their psychology profile.
    Reqs: ${requirements}
    Team: ${JSON.stringify(employees)}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          tasks: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                assignedTo: { type: Type.STRING, description: "ID of the recommended employee" },
                motivationWhy: { type: Type.STRING, description: "Why this task aligns with their personal 'Why'" }
              },
              required: ["title", "assignedTo", "motivationWhy"]
            }
          }
        },
        required: ["tasks"]
      }
    }
  });
  return JSON.parse(response.text || '{"tasks": []}');
};

export const processNaturalLanguageCommand = async (command: string, tasks: Task[]): Promise<string> => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Zenith Intelligence OS. Command: "${command}". Context: ${JSON.stringify(tasks.map(t => t.title))}`,
  });
  return response.text || "Ready for next command.";
};

/**
 * Generates a personality summary and archetype based on Ikigai data.
 */
export const generatePsychSummary = async (psych: UserPsychology): Promise<{ summary: string; archetype: string }> => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Analyze this user's Ikigai profile and psychological drivers. 
    Profile: ${JSON.stringify(psych)}
    Provide a professional but visceral personality summary (max 3 sentences) and a unique 'Industrial Archetype' name (e.g. 'The Precision Architect', 'The Chaos Navigator').`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: { type: Type.STRING },
          archetype: { type: Type.STRING }
        },
        required: ["summary", "archetype"]
      }
    }
  });
  return JSON.parse(response.text || '{"summary": "A highly capable operator.", "archetype": "The Professional"}');
};

/**
 * Matches a user's psychology to a list of company projects.
 */
export const matchUserToProjects = async (psych: UserPsychology, projects: any[]): Promise<any[]> => {
  const response = await ai.models.generateContent({
    model: "gemini-3-pro-preview",
    contents: `As an Industrial HR Agent, match this user profile to the following projects. 
    User Profile: ${JSON.stringify(psych)}
    Projects: ${JSON.stringify(projects)}
    For each project, provide a 'Fit Score' (0-100) and a 'Rationale' for why the company should choose this person.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            projectId: { type: Type.STRING },
            fitScore: { type: Type.NUMBER },
            rationale: { type: Type.STRING }
          },
          required: ["projectId", "fitScore", "rationale"]
        }
      }
    }
  });
  return JSON.parse(response.text || '[]');
};
