package com.prepiq.controller;

import com.prepiq.dto.DashboardStatsDto;
import com.prepiq.dto.ResultResponse;
import com.prepiq.dto.UserDto;
import com.prepiq.dto.RegisterRequest;
import jakarta.validation.Valid;
import com.prepiq.repository.QuestionRepository;
import com.prepiq.repository.QuizRepository;
import com.prepiq.repository.ResultRepository;
import com.prepiq.repository.UserRepository;
import com.prepiq.service.AuthService;
import com.prepiq.service.ResultService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/admin")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
@Tag(name = "Admin Operations", description = "Endpoints restricted to administrative users for system analytics and user management")
public class AdminController {

    private final UserRepository userRepository;
    private final QuizRepository quizRepository;
    private final QuestionRepository questionRepository;
    private final ResultRepository resultRepository;
    private final ResultService resultService;
    private final AuthService authService;
    private final com.prepiq.service.TestingService testingService;

    @GetMapping("/stats")
    @Operation(summary = "Get overall system stats for administrative dashboard")
    public ResponseEntity<DashboardStatsDto> getDashboardStats() {
        long totalUsers = userRepository.count();
        long totalQuizzes = quizRepository.count();
        long totalQuestions = questionRepository.count();
        long totalResults = resultRepository.count();

        // Get recent results
        List<ResultResponse> recentSubmissions = resultService.getAllResults().stream()
                .limit(5)
                .collect(Collectors.toList());

        // Get recent users
        List<UserDto> recentUsers = authService.getAllUsers().stream()
                .limit(5)
                .collect(Collectors.toList());

        long draftCount = questionRepository.countByStatus(com.prepiq.entity.QuestionStatus.DRAFT);
        long reviewCount = questionRepository.countByStatus(com.prepiq.entity.QuestionStatus.UNDER_REVIEW);
        long publishedCount = questionRepository.countByStatus(com.prepiq.entity.QuestionStatus.PUBLISHED);

        return ResponseEntity.ok(DashboardStatsDto.builder()
                .totalUsers(totalUsers)
                .totalQuizzes(totalQuizzes)
                .totalQuestions(totalQuestions)
                .totalResults(totalResults)
                .recentSubmissions(recentSubmissions)
                .recentUsers(recentUsers)
                .draftQuestions(draftCount)
                .reviewQuestions(reviewCount)
                .publishedQuestions(publishedCount)
                .build());
    }

    @GetMapping("/users")
    @Operation(summary = "Get list of all registered users")
    public ResponseEntity<List<UserDto>> getAllUsers() {
        return ResponseEntity.ok(authService.getAllUsers());
    }

    @PutMapping("/users/{userId}/role")
    @Operation(summary = "Change a user's role (STUDENT <-> ADMIN)")
    public ResponseEntity<String> changeRole(@PathVariable Long userId, @RequestParam String role) {
        authService.changeUserRole(userId, role);
        return ResponseEntity.ok("User role updated successfully");
    }

    @DeleteMapping("/users/{userId}")
    @Operation(summary = "Delete a user from the system")
    public ResponseEntity<Void> deleteUser(@PathVariable Long userId) {
        authService.deleteUser(userId);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/users")
    @Operation(summary = "Create a new user (student or admin) from the admin panel")
    public ResponseEntity<UserDto> createUser(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.ok(authService.createAdminUser(request));
    }

    @PostMapping("/seed-test-data")
    @Operation(summary = "Generate 100 dummy users across Bihar, UP, Jharkhand and Rajasthan and mock scores")
    public ResponseEntity<com.prepiq.dto.SeedingResultDto> seedTestData() {
        return ResponseEntity.ok(testingService.seedTestData());
    }

    @GetMapping("/ranking-stats")
    @Operation(summary = "Get currently seeded dummy users and ranking metrics")
    public ResponseEntity<com.prepiq.dto.SeedingResultDto> getRankingStats() {
        return ResponseEntity.ok(testingService.getRankingStats());
    }

    @PostMapping("/stress-test")
    @Operation(summary = "Stress test Leaderboards, Analytics, Rankings and AI Feedback using 1000 simulated requests")
    public ResponseEntity<com.prepiq.dto.StressTestResultDto> runStressTest() {
        return ResponseEntity.ok(testingService.runStressTest());
    }
}
