package com.prepiq.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.prepiq.dto.QuestionDto;
import com.prepiq.entity.*;
import com.prepiq.exception.ResourceNotFoundException;
import com.prepiq.repository.CategoryRepository;
import com.prepiq.repository.QuestionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class AIQuestionGenerationService {

    private final AIProviderService aiProviderService;
    private final DuplicateDetectionService duplicateDetectionService;
    private final QuestionRepository questionRepository;
    private final CategoryRepository categoryRepository;

    @Transactional
    public List<QuestionDto> generateBulkQuestions(
            Long categoryId,
            String difficulty,
            String topic,
            int totalCount,
            String createdBy
    ) {
        if (!aiProviderService.isConfigured()) {
            throw new com.prepiq.exception.BadRequestException("AI Provider Not Configured");
        }

        Category category = categoryRepository.findById(categoryId)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + categoryId));

        List<Question> savedQuestions = new ArrayList<>();
        ObjectMapper mapper = new ObjectMapper();

        // Fetch existing questions in this category to run duplicate checks
        List<Question> existingQuestions = questionRepository.findByCategoryId(categoryId);

        int batchSize = 5;
        int generatedCount = 0;
        int attempts = 0;
        int maxAttempts = (totalCount / batchSize + 2) * 2; // safety multiplier

        while (generatedCount < totalCount && attempts < maxAttempts) {
            attempts++;
            int questionsToAsk = Math.min(batchSize, totalCount - generatedCount);

            try {
                String jsonResponse = aiProviderService.generateMCQJson(topic, difficulty, questionsToAsk);
                JsonNode root = mapper.readTree(jsonResponse);
                JsonNode array = root.path("questions");

                if (array.isArray()) {
                    for (JsonNode qNode : array) {
                        String qText = qNode.path("questionText").asText();
                        
                        // Run duplicate detection against database and this batch's saved questions
                        boolean isDupe = false;
                        for (Question exQ : existingQuestions) {
                            if (duplicateDetectionService.isDuplicate(qText, exQ.getQuestionText())) {
                                isDupe = true;
                                break;
                            }
                        }
                        if (!isDupe) {
                            for (Question savedQ : savedQuestions) {
                                if (duplicateDetectionService.isDuplicate(qText, savedQ.getQuestionText())) {
                                    isDupe = true;
                                    break;
                                }
                            }
                        }

                        if (isDupe) {
                            log.info("Duplicate question skipped: {}", qText);
                            continue; // Skip duplicate question
                        }

                        Question question = Question.builder()
                                .category(category)
                                .questionText(qText)
                                .optionA(qNode.path("optionA").asText())
                                .optionB(qNode.path("optionB").asText())
                                .optionC(qNode.path("optionC").asText())
                                .optionD(qNode.path("optionD").asText())
                                .correctAnswer(qNode.path("correctAnswer").asText().toUpperCase().trim())
                                .explanation(qNode.path("explanation").asText())
                                .difficulty(Difficulty.valueOf(difficulty.toUpperCase()))
                                .status(QuestionStatus.DRAFT)
                                .isAiGenerated(true)
                                .tags(qNode.path("tags").asText())
                                .createdBy(createdBy)
                                .build();

                        savedQuestions.add(question);
                        generatedCount++;

                        if (generatedCount >= totalCount) {
                            break;
                        }
                    }
                }
            } catch (com.prepiq.exception.BadRequestException e) {
                log.error("AI Generation failed: {}", e.getMessage());
                throw e; // propagate configuration or api failure immediately
            } catch (Exception e) {
                log.error("Error generating batch index {}: {}", attempts, e.getMessage());
            }
        }

        if (savedQuestions.isEmpty()) {
            throw new com.prepiq.exception.BadRequestException("AI failed to generate any unique questions. Please configure your API key or refine the topic.");
        }

        List<Question> saved = questionRepository.saveAll(savedQuestions);
        return saved.stream().map(this::mapToDto).collect(Collectors.toList());
    }

    @Transactional
    public QuestionDto regenerateSingleQuestion(Long id) {
        if (!aiProviderService.isConfigured()) {
            throw new com.prepiq.exception.BadRequestException("AI Provider Not Configured");
        }

        Question existing = questionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Question not found with id: " + id));

        String topic = existing.getCategory().getName() + " - " + (existing.getTags() != null ? existing.getTags() : "");
        String difficulty = existing.getDifficulty().name();

        try {
            String jsonResponse = aiProviderService.generateMCQJson(topic, difficulty, 1);
            ObjectMapper mapper = new ObjectMapper();
            JsonNode root = mapper.readTree(jsonResponse);
            JsonNode array = root.path("questions");

            if (array.isArray() && array.size() > 0) {
                JsonNode qNode = array.get(0);
                
                existing.setQuestionText(qNode.path("questionText").asText());
                existing.setOptionA(qNode.path("optionA").asText());
                existing.setOptionB(qNode.path("optionB").asText());
                existing.setOptionC(qNode.path("optionC").asText());
                existing.setOptionD(qNode.path("optionD").asText());
                existing.setCorrectAnswer(qNode.path("correctAnswer").asText().toUpperCase().trim());
                existing.setExplanation(qNode.path("explanation").asText());
                existing.setTags(qNode.path("tags").asText());
                
                Question updated = questionRepository.save(existing);
                return mapToDto(updated);
            }
        } catch (com.prepiq.exception.BadRequestException e) {
            throw e;
        } catch (Exception e) {
            throw new com.prepiq.exception.BadRequestException("Failed to regenerate question: " + e.getMessage());
        }

        throw new com.prepiq.exception.BadRequestException("AI failed to regenerate the question. Try again.");
    }

    public boolean isAiConfigured() {
        return aiProviderService.isConfigured();
    }

    public String getPreferredProvider() {
        return "Google Gemini";
    }

    private QuestionDto mapToDto(Question question) {
        return QuestionDto.builder()
                .id(question.getId())
                .quizId(question.getQuiz() != null ? question.getQuiz().getId() : null)
                .categoryId(question.getCategory().getId())
                .categoryName(question.getCategory().getName())
                .questionText(question.getQuestionText())
                .optionA(question.getOptionA())
                .optionB(question.getOptionB())
                .optionC(question.getOptionC())
                .optionD(question.getOptionD())
                .correctAnswer(question.getCorrectAnswer())
                .explanation(question.getExplanation())
                .difficulty(question.getDifficulty().name())
                .status(question.getStatus() != null ? question.getStatus().name() : "PUBLISHED")
                .isAiGenerated(question.getIsAiGenerated())
                .tags(question.getTags())
                .createdBy(question.getCreatedBy())
                .build();
    }
}
