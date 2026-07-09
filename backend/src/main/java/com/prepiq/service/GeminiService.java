package com.prepiq.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.prepiq.exception.BadRequestException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.util.Map;
import java.util.concurrent.atomic.AtomicLong;

@Service
@Slf4j
public class GeminiService {

    @Value("${app.ai.gemini-key:}")
    private String configGeminiKey;

    private final HttpClient httpClient = HttpClient.newHttpClient();
    private final ObjectMapper objectMapper = new ObjectMapper();

    // Limit requests to 15 RPM (1 request every 4 seconds) to stay within Gemini free tier limits
    private final AtomicLong lastRequestTime = new AtomicLong(0);
    private static final long MIN_REQUEST_INTERVAL_MS = 4000;

    public String getApiKey() {
        String key = configGeminiKey;
        if (key == null || key.trim().isEmpty()) {
            key = System.getenv("GEMINI_API_KEY");
        }
        return key;
    }

    public boolean isConfigured() {
        String key = getApiKey();
        return key != null && !key.trim().isEmpty();
    }

    @jakarta.annotation.PostConstruct
    public void init() {
        if (isConfigured()) {
            log.info("Gemini API Key Loaded Successfully");
        } else {
            log.warn("Gemini API Key Missing");
        }
    }

    private void enforceRateLimit() {
        long now = System.currentTimeMillis();
        long last = lastRequestTime.get();
        long diff = now - last;
        if (diff < MIN_REQUEST_INTERVAL_MS) {
            long delay = MIN_REQUEST_INTERVAL_MS - diff;
            log.info("Gemini Rate Limiter spacing requests. Sleeping for {} ms...", delay);
            try {
                Thread.sleep(delay);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
        }
        lastRequestTime.set(System.currentTimeMillis());
    }

    public String callGeminiWithRetry(String prompt, boolean isJson) {
        if (!isConfigured()) {
            throw new BadRequestException("AI Provider Not Configured");
        }

        int maxRetries = 3;
        int attempt = 0;
        long backoff = 1000; // 1s backoff

        while (true) {
            attempt++;
            enforceRateLimit();
            try {
                return executeGeminiCall(prompt, isJson);
            } catch (Exception e) {
                log.warn("Gemini API call attempt {} failed: {}", attempt, e.getMessage());
                if (attempt >= maxRetries) {
                    log.error("Gemini API failed after {} attempts.", maxRetries, e);
                    throw new BadRequestException("Question generation failed. Reason: " + e.getMessage());
                }
                try {
                    Thread.sleep(backoff);
                } catch (InterruptedException ie) {
                    Thread.currentThread().interrupt();
                    throw new BadRequestException("Question generation failed. Reason: " + ie.getMessage());
                }
                backoff *= 2;
            }
        }
    }

    private String executeGeminiCall(String prompt, boolean isJson) throws Exception {
        String apiKey = getApiKey().trim();
        String url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=" + apiKey;

        Map<String, Object> part = Map.of("text", prompt);
        Map<String, Object> contentItem = Map.of("parts", java.util.List.of(part));
        
        Map<String, Object> payload;
        if (isJson) {
            Map<String, Object> genConfig = Map.of("responseMimeType", "application/json");
            payload = Map.of(
                    "contents", java.util.List.of(contentItem),
                    "generationConfig", genConfig
            );
        } else {
            payload = Map.of("contents", java.util.List.of(contentItem));
        }

        String jsonPayload = objectMapper.writeValueAsString(payload);

        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(url))
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(jsonPayload, StandardCharsets.UTF_8))
                .build();

        HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
        if (response.statusCode() != 200) {
            throw new Exception("Gemini API returned status code " + response.statusCode() + ": " + response.body());
        }

        JsonNode rootNode = objectMapper.readTree(response.body());
        String textOutput = rootNode.path("candidates").get(0).path("content").path("parts").get(0).path("text").asText();
        return cleanJsonResponse(textOutput);
    }

    private String cleanJsonResponse(String response) {
        if (response == null) return "";
        String clean = response.trim();
        if (clean.startsWith("```json")) {
            clean = clean.substring(7);
        } else if (clean.startsWith("```")) {
            clean = clean.substring(3);
        }
        if (clean.endsWith("```")) {
            clean = clean.substring(0, clean.length() - 3);
        }
        return clean.trim();
    }
}
