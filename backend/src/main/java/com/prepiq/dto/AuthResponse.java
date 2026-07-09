package com.prepiq.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AuthResponse {
    private String token;
    private String refreshToken;
    private String username;
    private String email;
    private String fullName;
    private String role;
    private Integer dailyStreak;
    private Integer streakFreezeCount;
    private Long stateId;
    private String stateName;
    private Long districtId;
    private String districtName;
    private String targetExam;
    private Boolean onboardingCompleted;
    private Integer dailyTargetQuestions;
    private Boolean emailVerified;
}

