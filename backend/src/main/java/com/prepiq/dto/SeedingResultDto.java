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
public class SeedingResultDto {
    private int usersCreated;
    private int resultsCreated;
    private boolean verificationPassed;
    private Map<String, Long> userCountByState;
    private Map<String, Long> userCountByExam;
    private List<UserRankingVerification> sampleVerifications;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class UserRankingVerification {
        private String username;
        private String fullName;
        private String stateName;
        private String districtName;
        private String targetExam;
        private double score;
        private int nationalRank;
        private int stateRank;
        private int districtRank;
        private boolean ranksValid;
    }
}
