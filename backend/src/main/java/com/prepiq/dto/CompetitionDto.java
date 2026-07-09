package com.prepiq.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CompetitionDto {
    private Integer districtRank;
    private Integer stateRank;
    private Double districtPointsToNext;
    private Double statePointsToNext;
    private List<LeaderboardDto> nearbyCompetitors;
}
