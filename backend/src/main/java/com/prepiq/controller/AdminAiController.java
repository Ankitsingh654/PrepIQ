package com.prepiq.controller;

import com.prepiq.dto.AiStatusResponse;
import com.prepiq.exception.BadRequestException;
import com.prepiq.service.GeminiService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/admin/ai")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "Admin AI Management", description = "Endpoints for AI status checking and testing connection")
public class AdminAiController {

    private final GeminiService geminiService;

    @GetMapping("/status")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Get AI configuration status")
    public ResponseEntity<AiStatusResponse> getAiStatus() {
        boolean configured = geminiService.isConfigured();
        AiStatusResponse response = AiStatusResponse.builder()
                .configured(configured)
                .provider("GEMINI")
                .status(configured ? "READY" : "NOT_CONFIGURED")
                .build();
        return ResponseEntity.ok(response);
    }

    @PostMapping("/test-connection")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Test Gemini connection by generating a sample question")
    public ResponseEntity<String> testConnection() {
        if (!geminiService.isConfigured()) {
            throw new BadRequestException("AI Provider Not Configured: Gemini API key is missing from environment variables and application.yml");
        }
        
        String testPrompt = "Generate exactly 1 sample multiple-choice question for SSC General Science.\n" +
                "Respond ONLY with a JSON object in this format (no markdown blocks, just the raw JSON):\n" +
                "{\n" +
                "  \"questionText\": \"...\",\n" +
                "  \"optionA\": \"...\",\n" +
                "  \"optionB\": \"...\",\n" +
                "  \"optionC\": \"...\",\n" +
                "  \"optionD\": \"...\",\n" +
                "  \"correctAnswer\": \"A|B|C|D\",\n" +
                "  \"explanation\": \"...\"\n" +
                "}";

        try {
            String response = geminiService.callGeminiWithRetry(testPrompt, true);
            return ResponseEntity.ok(response);
        } catch (BadRequestException e) {
            throw e;
        } catch (Exception e) {
            throw new BadRequestException("Gemini API connection failed: " + e.getMessage());
        }
    }
}
