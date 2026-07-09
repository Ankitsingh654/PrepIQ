package com.prepiq.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LeaderboardDto {
    private Integer rankPosition;
    private String username;
    private String fullName;
    private Double score;
    private Double accuracy;
    private String rankingType;
    private Long mockTestsCount;
    private String targetExam;
}

