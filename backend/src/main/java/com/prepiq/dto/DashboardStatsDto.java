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
public class DashboardStatsDto {
    private Long totalUsers;
    private Long totalQuizzes;
    private Long totalQuestions;
    private Long totalResults;
    private List<ResultResponse> recentSubmissions;
    private List<UserDto> recentUsers;
    private Long draftQuestions;
    private Long reviewQuestions;
    private Long publishedQuestions;
}
