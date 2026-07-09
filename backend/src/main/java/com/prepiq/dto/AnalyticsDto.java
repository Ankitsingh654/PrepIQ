package com.prepiq.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AnalyticsDto {
    private Double accuracyPercentage;
    private Long totalQuizzesAttempted;
    private Integer totalQuestionsAttempted;
    private Integer dailyStreak;
    private List<String> strongTopics;
    private List<String> weakTopics;
    private Map<String, Double> weeklyProgress; // Day -> Avg Score
    private Map<String, Double> monthlyProgress; // Week/Month -> Avg Score
    private Map<String, Integer> categoryWiseQuizzes; // Category Name -> Count
    private Integer nationalRank;
    private Integer stateRank;
    private Integer districtRank;
    private String stateName;
    private String districtName;
    
    // New customized analytics fields
    private Map<String, Double> examReadiness;
    private Map<String, Double> categoryAccuracies;
    private List<AchievementDto> achievements;
    private Integer questionsAttemptedToday;
    private Integer dailyTargetQuestions;
}

