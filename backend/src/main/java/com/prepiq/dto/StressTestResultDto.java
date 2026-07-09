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
public class StressTestResultDto {
    private int totalRequests;
    private int successfulRequests;
    private int failedRequests;
    private double successRate;
    private double totalTimeSeconds;
    private double throughputRps;
    
    private double avgLeaderboardLatencyMs;
    private double avgAnalyticsLatencyMs;
    private double avgAiFeedbackLatencyMs;
    private double avgQuizSubmissionLatencyMs;
    
    private double p95LatencyMs;
    private double p99LatencyMs;
    
    private Map<String, Object> systemDetails;
}
