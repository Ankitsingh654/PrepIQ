package com.prepiq.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class QuestionDto {
    private Long id;
    
    private Long quizId;

    @NotNull(message = "Category ID is required")
    private Long categoryId;

    private String categoryName;

    @NotBlank(message = "Question text is required")
    private String questionText;

    @NotBlank(message = "Option A is required")
    private String optionA;

    @NotBlank(message = "Option B is required")
    private String optionB;

    @NotBlank(message = "Option C is required")
    private String optionC;

    @NotBlank(message = "Option D is required")
    private String optionD;

    @NotBlank(message = "Correct answer (A, B, C, or D) is required")
    private String correctAnswer;

    private String explanation;

    @NotBlank(message = "Difficulty level is required")
    private String difficulty; // EASY, MEDIUM, HARD

    private String status; // DRAFT, UNDER_REVIEW, PUBLISHED

    private Boolean isAiGenerated;
    private String tags;
    private String createdBy;
}
