package com.prepiq.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.Map;

@Data
public class ResultSubmissionDto {
    @NotNull(message = "Quiz ID is required")
    private Long quizId;

    // Map of Question ID -> Selected Answer (e.g. "A", "B", "C", "D")
    private Map<Long, String> answers;

    @NotNull(message = "Time taken is required")
    private Integer timeTakenSeconds;
}
