package com.prepiq.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ResultResponse {
    private Long id;
    private Long quizId;
    private String quizTitle;
    private String categoryName;
    private Double score;
    private Double accuracy;
    private Integer correctAnswers;
    private Integer wrongAnswers;
    private Integer timeTakenSeconds;
    private String submissionDate;
    private Integer totalQuestions;
    private Double positiveMarks;
    private Double negativeMarks;
    
    // Detailed question evaluation list/map for user review
    private Map<Long, Boolean> questionEvaluations; // questionId -> isCorrect
}
