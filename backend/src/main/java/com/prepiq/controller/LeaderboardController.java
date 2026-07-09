package com.prepiq.controller;

import com.prepiq.dto.LeaderboardDto;
import com.prepiq.service.LeaderboardService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/leaderboard")
@RequiredArgsConstructor
@Tag(name = "Leaderboard", description = "Endpoints for fetching competitive student rankings")
public class LeaderboardController {

    private final LeaderboardService leaderboardService;

    @GetMapping
    @Operation(summary = "Get current rankings (DAILY, WEEKLY, MONTHLY, ALL_TIME)")
    public ResponseEntity<List<LeaderboardDto>> getLeaderboard(
            @RequestParam(defaultValue = "ALL_TIME") String type,
            @RequestParam(required = false) Long stateId,
            @RequestParam(required = false) Long districtId
    ) {
        return ResponseEntity.ok(leaderboardService.getLeaderboard(type, stateId, districtId));
    }

    @GetMapping("/competition")
    @Operation(summary = "Get local district/state rank and competition details for the authenticated user")
    public ResponseEntity<com.prepiq.dto.CompetitionDto> getCompetitionStats(
            @org.springframework.security.core.annotation.AuthenticationPrincipal org.springframework.security.core.userdetails.UserDetails userDetails
    ) {
        return ResponseEntity.ok(leaderboardService.getCompetitionStats(userDetails.getUsername()));
    }

}
