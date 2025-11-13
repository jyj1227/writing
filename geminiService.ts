
import { GoogleGenAI, Type } from "@google/genai";
import type { Metadata, AnalysisResult } from '../types';

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      // Remove "data:image/jpeg;base64," prefix
      resolve(result.split(',')[1]);
    };
    reader.onerror = error => reject(error);
  });
}

const responseSchema = {
    type: Type.OBJECT,
    properties: {
        originalText: {
            type: Type.STRING,
            description: "Transcribe the handwriting from the image as accurately as possible, preserving the original line breaks and spacing."
        },
        refinedText: {
            type: Type.STRING,
            description: "Proofread the original text. Correct any spelling mistakes, fix grammar, and improve punctuation to make it more readable."
        },
        markdownText: {
            type: Type.STRING,
            description: "Create a clean, formatted document in Markdown. It should start with the title, student name, and class, followed by the refined text."
        }
    },
    required: ["originalText", "refinedText", "markdownText"]
};


export const analyzeHandwriting = async (imageFile: File, metadata: Metadata): Promise<AnalysisResult> => {
  if (!process.env.API_KEY) {
    throw new Error("API_KEY is not set in environment variables.");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const imageBase64 = await fileToBase64(imageFile);
  const imageMimeType = imageFile.type;

  const prompt = `
    You are an assistant for a Korean school teacher. Your task is to analyze a photo of a student's handwriting and provide three different text versions based on the content.

    The student's information is as follows:
    - Title: ${metadata.title}
    - Student Name: ${metadata.studentName}
    - Class: ${metadata.studentClass}

    Based on the provided image, please generate the following three text outputs and return them in a JSON format:

    1.  **originalText**: Transcribe the handwriting from the image as accurately as possible in Korean.
    2.  **refinedText**: Take the original text and proofread it in Korean. Correct spelling, grammar, and punctuation.
    3.  **markdownText**: Create a Markdown document in Korean. Start with the metadata (제목, 글쓴이, 학년/반) followed by the refined text. Example:
        제목: ${metadata.title}
        글쓴이: ${metadata.studentName}
        학년/반: ${metadata.studentClass}
        ---
        (Refined text content here)

    Please ensure your entire output is a single, valid JSON object matching the requested schema.
  `;

  try {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: {
            parts: [
                { inlineData: { mimeType: imageMimeType, data: imageBase64 } },
                { text: prompt }
            ]
        },
        config: {
            responseMimeType: "application/json",
            responseSchema: responseSchema,
        },
    });

    const resultText = response.text.trim();
    const resultJson = JSON.parse(resultText);
    
    return resultJson as AnalysisResult;

  } catch (error) {
    console.error("Error analyzing handwriting with Gemini:", error);
    throw new Error("손글씨 분석 중 오류가 발생했습니다. 이미지나 프롬프트를 확인해주세요.");
  }
};
