package com.prepiq.controller;

import com.prepiq.dto.QuizDto;
import com.prepiq.service.QuizService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/quizzes")
@RequiredArgsConstructor
@Tag(name = "Quiz Management", description = "Endpoints to view, attempt, and edit quizzes")
public class QuizController {

    private final QuizService quizService;

    @GetMapping
    @Operation(summary = "Get all quizzes")
    public ResponseEntity<List<QuizDto>> getAllQuizzes(@RequestParam(required = false) Long stateId) {
        return ResponseEntity.ok(quizService.getAllQuizzes(stateId));
    }

    @GetMapping("/recommendations")
    @Operation(summary = "Get smart recommendations based on user's weak categories")
    public ResponseEntity<List<QuizDto>> getRecommendations(
            @org.springframework.security.core.annotation.AuthenticationPrincipal org.springframework.security.core.userdetails.UserDetails userDetails,
            @RequestParam(required = false) Long stateId
    ) {
        return ResponseEntity.ok(quizService.getRecommendedQuizzes(userDetails.getUsername(), stateId));
    }

    @GetMapping("/category/{slug}")
    @Operation(summary = "Get quizzes by category slug")
    public ResponseEntity<List<QuizDto>> getQuizzesByCategory(
            @PathVariable String slug,
            @RequestParam(required = false) Long stateId
    ) {
        return ResponseEntity.ok(quizService.getQuizzesByCategory(slug, stateId));
    }


    @GetMapping("/difficulty/{difficulty}")
    @Operation(summary = "Get quizzes by difficulty level")
    public ResponseEntity<List<QuizDto>> getQuizzesByDifficulty(@PathVariable String difficulty) {
        return ResponseEntity.ok(quizService.getQuizzesByDifficulty(difficulty));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get quiz details along with question lists")
    public ResponseEntity<QuizDto> getQuizById(@PathVariable Long id) {
        return ResponseEntity.ok(quizService.getQuizById(id));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Create a new quiz (Admin only)")
    public ResponseEntity<QuizDto> createQuiz(@Valid @RequestBody QuizDto dto) {
        return ResponseEntity.ok(quizService.createQuiz(dto));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Update an existing quiz (Admin only)")
    public ResponseEntity<QuizDto> updateQuiz(@PathVariable Long id, @Valid @RequestBody QuizDto dto) {
        return ResponseEntity.ok(quizService.updateQuiz(id, dto));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Delete a quiz (Admin only)")
    public ResponseEntity<Void> deleteQuiz(@PathVariable Long id) {
        quizService.deleteQuiz(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/clone")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Clone a quiz along with all its questions (Admin only)")
    public ResponseEntity<QuizDto> cloneQuiz(@PathVariable Long id) {
        return ResponseEntity.ok(quizService.cloneQuiz(id));
    }

    @PostMapping(value = "/bulk-upload", consumes = "multipart/form-data")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Bulk upload quizzes from a CSV/Excel file (Admin only)")
    public ResponseEntity<List<com.prepiq.dto.QuizDto>> bulkUploadQuizzes(
            @RequestParam("file") org.springframework.web.multipart.MultipartFile file
    ) {
        return ResponseEntity.ok(quizService.bulkUploadQuizzes(file));
    }
}
