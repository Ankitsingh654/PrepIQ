package com.prepiq.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class QuizDto {
    private Long id;

    @NotBlank(message = "Title is required")
    private String title;

    private String description;

    @NotNull(message = "Category ID is required")
    private Long categoryId;

    private String categoryName;

    @NotBlank(message = "Difficulty is required")
    private String difficulty; // EASY, MEDIUM, HARD

    @NotNull(message = "Duration in minutes is required")
    private Integer durationMinutes;

    @Builder.Default
    private Double positiveMarks = 2.0;

    @Builder.Default
    private Double negativeMarks = 0.5;

    private Integer questionCount;

    private boolean isStateSpecific;
    private boolean isPremium;
    private Long stateId;
    private String stateName;

    private List<QuestionDto> questions;
}

