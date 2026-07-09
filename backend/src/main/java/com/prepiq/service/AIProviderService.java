package com.prepiq.service;

import com.prepiq.exception.BadRequestException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AIProviderService {

    private final GeminiService geminiService;

    public String generateMCQJson(String topic, String difficulty, int count) {
        String prompt = "Generate exactly " + count + " multiple-choice questions for the topic: \"" + topic + "\", with difficulty level: " + difficulty + ".\n" +
                "The questions must resemble real exam patterns of SSC, Railway, Banking, BPSC, Bihar CTET, or UPSC.\n" +
                "Respond ONLY with a JSON object containing a 'questions' array. Do not include markdown code block formatting (like ```json ... ```) in your output, just the raw JSON text. Each item in the array must match this schema exactly:\n" +
                "{\n" +
                "  \"questionText\": \"...\",\n" +
                "  \"optionA\": \"...\",\n" +
                "  \"optionB\": \"...\",\n" +
                "  \"optionC\": \"...\",\n" +
                "  \"optionD\": \"...\",\n" +
                "  \"correctAnswer\": \"A|B|C|D\",\n" +
                "  \"explanation\": \"...\",\n" +
                "  \"difficulty\": \"" + difficulty + "\",\n" +
                "  \"tags\": \"...\"\n" +
                "}";

        return geminiService.callGeminiWithRetry(prompt, true);
    }

    public String generateExplanation(String questionText, String optionA, String optionB, String optionC, String optionD, String correctAnswer) {
        String prompt = "Review this multiple choice question and write a detailed, step-by-step educational explanation/solution justifying why option " + correctAnswer + " is correct.\n" +
                "Question: \"" + questionText + "\"\n" +
                "Option A: \"" + optionA + "\"\n" +
                "Option B: \"" + optionB + "\"\n" +
                "Option C: \"" + optionC + "\"\n" +
                "Option D: \"" + optionD + "\"\n" +
                "Correct Answer: Option " + correctAnswer + "\n" +
                "Respond with the raw text of the explanation only. Do not wrap in markdown quotes or extra headers.";
        
        return geminiService.callGeminiWithRetry(prompt, false);
    }

    public boolean isConfigured() {
        return geminiService.isConfigured();
    }
}
