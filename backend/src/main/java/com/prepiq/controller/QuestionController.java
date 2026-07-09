package com.prepiq.controller;

import com.prepiq.dto.QuestionDto;
import com.prepiq.service.QuestionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/questions")
@RequiredArgsConstructor
@Tag(name = "Question Management", description = "Endpoints for creating questions and managing student bookmarks")
public class QuestionController {

    private final QuestionService questionService;
    private final com.prepiq.service.AIQuestionGenerationService questionGenerationService;

    @GetMapping
    @Operation(summary = "Get all questions")
    public ResponseEntity<List<QuestionDto>> getAllQuestions() {
        return ResponseEntity.ok(questionService.getAllQuestions());
    }

    @GetMapping("/search")
    @Operation(summary = "Search and filter questions with pagination")
    public ResponseEntity<org.springframework.data.domain.Page<QuestionDto>> searchQuestions(
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) Long quizId,
            @RequestParam(required = false) String difficulty,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String query,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        return ResponseEntity.ok(questionService.searchQuestions(categoryId, quizId, difficulty, status, query, page, size));
    }

    @GetMapping("/export")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Export filtered questions to CSV/Excel (Admin only)")
    public ResponseEntity<byte[]> exportQuestions(
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) Long quizId,
            @RequestParam(required = false) String difficulty,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String query,
            @RequestParam(defaultValue = "csv") String format
    ) {
        List<QuestionDto> questions = questionService.searchQuestions(categoryId, quizId, difficulty, status, query, 0, Integer.MAX_VALUE).getContent();
        
        byte[] content;
        String filename;
        String contentType;
        
        if ("excel".equalsIgnoreCase(format) || "xlsx".equalsIgnoreCase(format)) {
            content = generateExcelBytes(questions);
            filename = "questions_export.xlsx";
            contentType = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
        } else {
            content = generateCsvBytes(questions);
            filename = "questions_export.csv";
            contentType = "text/csv";
        }
        
        return ResponseEntity.ok()
                .header(org.springframework.http.HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
                .header(org.springframework.http.HttpHeaders.CONTENT_TYPE, contentType)
                .body(content);
    }

    private byte[] generateCsvBytes(List<QuestionDto> questions) {
        StringBuilder sb = new StringBuilder();
        sb.append("Question Text,Option A,Option B,Option C,Option D,Correct Answer,Explanation,Difficulty,Status\n");
        for (QuestionDto q : questions) {
            sb.append("\"").append(escapeCsv(q.getQuestionText())).append("\",")
              .append("\"").append(escapeCsv(q.getOptionA())).append("\",")
              .append("\"").append(escapeCsv(q.getOptionB())).append("\",")
              .append("\"").append(escapeCsv(q.getOptionC())).append("\",")
              .append("\"").append(escapeCsv(q.getOptionD())).append("\",")
              .append("\"").append(escapeCsv(q.getCorrectAnswer())).append("\",")
              .append("\"").append(escapeCsv(q.getExplanation())).append("\",")
              .append("\"").append(escapeCsv(q.getDifficulty())).append("\",")
              .append("\"").append(escapeCsv(q.getStatus())).append("\"\n");
        }
        return sb.toString().getBytes(java.nio.charset.StandardCharsets.UTF_8);
    }

    private String escapeCsv(String str) {
        if (str == null) return "";
        return str.replace("\"", "\"\"");
    }

    private byte[] generateExcelBytes(List<QuestionDto> questions) {
        try (org.apache.poi.ss.usermodel.Workbook workbook = new org.apache.poi.xssf.usermodel.XSSFWorkbook();
             java.io.ByteArrayOutputStream out = new java.io.ByteArrayOutputStream()) {
            
            org.apache.poi.ss.usermodel.Sheet sheet = workbook.createSheet("Questions");
            
            org.apache.poi.ss.usermodel.Row header = sheet.createRow(0);
            String[] cols = {"Question Text", "Option A", "Option B", "Option C", "Option D", "Correct Answer", "Explanation", "Difficulty", "Status"};
            for (int i = 0; i < cols.length; i++) {
                org.apache.poi.ss.usermodel.Cell cell = header.createCell(i);
                cell.setCellValue(cols[i]);
            }
            
            int rowIdx = 1;
            for (QuestionDto q : questions) {
                org.apache.poi.ss.usermodel.Row row = sheet.createRow(rowIdx++);
                row.createCell(0).setCellValue(q.getQuestionText());
                row.createCell(1).setCellValue(q.getOptionA());
                row.createCell(2).setCellValue(q.getOptionB());
                row.createCell(3).setCellValue(q.getOptionC());
                row.createCell(4).setCellValue(q.getOptionD());
                row.createCell(5).setCellValue(q.getCorrectAnswer());
                row.createCell(6).setCellValue(q.getExplanation());
                row.createCell(7).setCellValue(q.getDifficulty());
                row.createCell(8).setCellValue(q.getStatus());
            }
            
            workbook.write(out);
            return out.toByteArray();
        } catch (Exception e) {
            return new byte[0];
        }
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get question by ID")
    public ResponseEntity<QuestionDto> getQuestionById(@PathVariable Long id) {
        return ResponseEntity.ok(questionService.getQuestionById(id));
    }

    @GetMapping("/quiz/{quizId}")
    @Operation(summary = "Get all questions associated with a quiz")
    public ResponseEntity<List<QuestionDto>> getQuestionsByQuiz(@PathVariable Long quizId) {
        return ResponseEntity.ok(questionService.getQuestionsByQuiz(quizId));
    }

    @GetMapping("/category/{categoryId}")
    @Operation(summary = "Get questions by category")
    public ResponseEntity<List<QuestionDto>> getQuestionsByCategory(@PathVariable Long categoryId) {
        return ResponseEntity.ok(questionService.getQuestionsByCategory(categoryId));
    }

    @GetMapping("/random")
    @Operation(summary = "Get random questions for a custom practice session")
    public ResponseEntity<List<QuestionDto>> getRandomQuestions(
            @RequestParam Long categoryId,
            @RequestParam(required = false) String difficulty,
            @RequestParam(defaultValue = "10") int limit
    ) {
        return ResponseEntity.ok(questionService.getRandomQuestions(categoryId, difficulty, limit));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Create a new exam question (Admin only)")
    public ResponseEntity<QuestionDto> createQuestion(@Valid @RequestBody QuestionDto dto) {
        return ResponseEntity.ok(questionService.createQuestion(dto));
    }

    @PostMapping(value = "/bulk-upload", consumes = "multipart/form-data")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Bulk upload questions from a CSV/Excel file (Admin only)")
    public ResponseEntity<List<QuestionDto>> bulkUploadQuestions(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "quizId", required = false) Long quizId,
            @RequestParam("categoryId") Long categoryId
    ) {
        return ResponseEntity.ok(questionService.bulkUploadQuestions(file, quizId, categoryId));
    }

    @GetMapping("/ai-status")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Check if AI providers are configured (Admin only)")
    public ResponseEntity<java.util.Map<String, Object>> getAiStatus() {
        boolean configured = questionGenerationService.isAiConfigured();
        String provider = questionGenerationService.getPreferredProvider();
        return ResponseEntity.ok(java.util.Map.of(
            "configured", configured,
            "provider", provider
        ));
    }

    @PostMapping("/generate-ai")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Generate draft questions using AI (Admin only)")
    public ResponseEntity<List<QuestionDto>> generateAiQuestions(
            @RequestParam Long categoryId,
            @RequestParam(required = false) String difficulty,
            @RequestParam(required = false) String topic,
            @RequestParam(defaultValue = "5") int count,
            @org.springframework.security.core.annotation.AuthenticationPrincipal org.springframework.security.core.userdetails.UserDetails userDetails
    ) {
        return ResponseEntity.ok(questionGenerationService.generateBulkQuestions(categoryId, difficulty, topic, count, userDetails.getUsername()));
    }

    @PostMapping("/{id}/regenerate")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Regenerate a single question using AI (Admin only)")
    public ResponseEntity<QuestionDto> regenerateQuestion(@PathVariable Long id) {
        return ResponseEntity.ok(questionGenerationService.regenerateSingleQuestion(id));
    }

    @PostMapping("/{id}/generate-explanation")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Generate explanation for a question using AI (Admin only)")
    public ResponseEntity<String> generateAiExplanation(@PathVariable Long id) {
        return ResponseEntity.ok(questionService.generateAiExplanation(id));
    }

    @PostMapping(value = "/extract-pdf", consumes = "multipart/form-data")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Extract draft questions from a PDF file (Admin only)")
    public ResponseEntity<List<QuestionDto>> extractPdfQuestions(
            @RequestParam("file") MultipartFile file
    ) {
        return ResponseEntity.ok(questionService.extractQuestionsFromPdf(file));
    }

    @PostMapping(value = "/extract-ocr", consumes = "multipart/form-data")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Extract draft questions from an image using OCR (Admin only)")
    public ResponseEntity<List<QuestionDto>> extractOcrQuestions(
            @RequestParam("file") MultipartFile file
    ) {
        return ResponseEntity.ok(questionService.extractQuestionsFromOcr(file));
    }

    @PostMapping("/check-duplicates")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Check if a question text has exact duplicates in database (Admin only)")
    public ResponseEntity<List<QuestionDto>> checkDuplicates(@RequestParam String questionText) {
        return ResponseEntity.ok(questionService.checkDuplicates(questionText));
    }

    @PostMapping("/bulk-update")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Bulk update category, difficulty, or status for a list of questions (Admin only)")
    public ResponseEntity<Void> bulkUpdate(
            @RequestParam List<Long> ids,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) String difficulty,
            @RequestParam(required = false) String status
    ) {
        questionService.bulkUpdateMetadata(ids, categoryId, difficulty, status);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Update an existing question (Admin only)")
    public ResponseEntity<QuestionDto> updateQuestion(@PathVariable Long id, @Valid @RequestBody QuestionDto dto) {
        return ResponseEntity.ok(questionService.updateQuestion(id, dto));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Delete a question (Admin only)")
    public ResponseEntity<Void> deleteQuestion(@PathVariable Long id) {
        questionService.deleteQuestion(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/bookmark")
    @Operation(summary = "Toggle bookmark status on a question")
    public ResponseEntity<Boolean> toggleBookmark(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        boolean bookmarked = questionService.toggleBookmark(userDetails.getUsername(), id);
        return ResponseEntity.ok(bookmarked);
    }

    @GetMapping("/bookmarks")
    @Operation(summary = "Get all bookmarked questions for the logged-in user")
    public ResponseEntity<List<QuestionDto>> getBookmarks(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(questionService.getBookmarkedQuestions(userDetails.getUsername()));
    }

    @GetMapping("/{id}/bookmarked")
    @Operation(summary = "Check if a question is bookmarked by the user")
    public ResponseEntity<Boolean> isBookmarked(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        return ResponseEntity.ok(questionService.isQuestionBookmarked(userDetails.getUsername(), id));
    }
}
