package com.prepiq.controller;

import com.prepiq.dto.ResultResponse;
import com.prepiq.dto.ResultSubmissionDto;
import com.prepiq.service.ResultService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/results")
@RequiredArgsConstructor
@Tag(name = "Results & Submissions", description = "Endpoints for submitting completed quizzes and reviewing performance history")
public class ResultController {

    private final ResultService resultService;
    private final com.prepiq.service.AiCoachService aiCoachService;

    @GetMapping("/{id}/ai-coach")
    @Operation(summary = "Get AI Coach performance recommendations for a quiz attempt result")
    public ResponseEntity<com.prepiq.entity.AiCoachFeedback> getAiCoachFeedback(@PathVariable Long id) {
        // First try the cache (feedback already generated at submission time).
        // If not found (e.g. first deploy, or submission pre-dates this feature),
        // fall back to generateFeedbackByResultId which owns a fresh @Transactional
        // scope with JOIN FETCH — no LazyInitializationException risk.
        return aiCoachService.getFeedbackByResultId(id)
                .or(() -> aiCoachService.generateFeedbackByResultId(id))
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/submit")
    @Operation(summary = "Submit completed quiz answers and receive scoring")
    public ResponseEntity<ResultResponse> submitQuiz(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody ResultSubmissionDto submission
    ) {
        return ResponseEntity.ok(resultService.submitQuiz(userDetails.getUsername(), submission));
    }

    @GetMapping("/my")
    @Operation(summary = "Get the logged-in user's quiz attempt results")
    public ResponseEntity<List<ResultResponse>> getMyResults(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(resultService.getUserResults(userDetails.getUsername()));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get detailed analysis of a specific quiz attempt result")
    public ResponseEntity<ResultResponse> getResultById(@PathVariable Long id) {
        return ResponseEntity.ok(resultService.getResultById(id));
    }
}
