package com.prepiq.service;

import com.prepiq.dto.QuestionDto;
import com.prepiq.entity.*;
import com.prepiq.exception.ResourceNotFoundException;
import com.prepiq.exception.BadRequestException;
import com.prepiq.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.web.multipart.MultipartFile;
import org.apache.poi.ss.usermodel.*;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class QuestionService {

    private final QuestionRepository questionRepository;
    private final QuizRepository quizRepository;
    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;
    private final BookmarkRepository bookmarkRepository;
    private final AIProviderService aiProviderService;

    @Transactional(readOnly = true)
    public List<QuestionDto> getAllQuestions() {
        return questionRepository.findAll().stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public Page<QuestionDto> searchQuestions(
            Long categoryId,
            Long quizId,
            String difficulty,
            String status,
            String query,
            int page,
            int size
    ) {
        Difficulty diff = (difficulty != null && !difficulty.isBlank()) ? Difficulty.valueOf(difficulty.toUpperCase()) : null;
        QuestionStatus qStatus = (status != null && !status.isBlank()) ? QuestionStatus.valueOf(status.toUpperCase()) : null;
        String searchQuery = (query != null && !query.isBlank()) ? query.trim() : null;

        Pageable pageable = PageRequest.of(page, size, Sort.by("id").descending());
        return questionRepository.searchQuestions(categoryId, quizId, diff, qStatus, searchQuery, pageable)
                .map(this::mapToDto);
    }

    @Transactional(readOnly = true)
    public List<QuestionDto> getQuestionsByQuiz(Long quizId) {
        return questionRepository.findByQuizId(quizId).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<QuestionDto> getQuestionsByCategory(Long categoryId) {
        return questionRepository.findByCategoryId(categoryId).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<QuestionDto> getRandomQuestions(Long categoryId, String difficulty, int limit) {
        List<Question> questions;
        if (difficulty == null || difficulty.isBlank()) {
            questions = questionRepository.findRandomQuestionsByCategory(categoryId, limit);
        } else {
            questions = questionRepository.findRandomQuestions(categoryId, difficulty.toUpperCase(), limit);
        }
        return questions.stream().map(this::mapToDto).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public QuestionDto getQuestionById(Long id) {
        Question question = questionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Question not found with id: " + id));
        return mapToDto(question);
    }

    @Transactional
    public QuestionDto createQuestion(QuestionDto dto) {
        Category category = categoryRepository.findById(dto.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + dto.getCategoryId()));

        Quiz quiz = null;
        if (dto.getQuizId() != null) {
            quiz = quizRepository.findById(dto.getQuizId())
                    .orElseThrow(() -> new ResourceNotFoundException("Quiz not found with id: " + dto.getQuizId()));
        }

        QuestionStatus qStatus = QuestionStatus.PUBLISHED;
        if (dto.getStatus() != null && !dto.getStatus().isBlank()) {
            qStatus = QuestionStatus.valueOf(dto.getStatus().toUpperCase());
        }

        Question question = Question.builder()
                .category(category)
                .quiz(quiz)
                .questionText(dto.getQuestionText())
                .optionA(dto.getOptionA())
                .optionB(dto.getOptionB())
                .optionC(dto.getOptionC())
                .optionD(dto.getOptionD())
                .correctAnswer(dto.getCorrectAnswer().toUpperCase())
                .explanation(dto.getExplanation())
                .difficulty(Difficulty.valueOf(dto.getDifficulty().toUpperCase()))
                .status(qStatus)
                .isAiGenerated(dto.getIsAiGenerated() != null ? dto.getIsAiGenerated() : false)
                .tags(dto.getTags())
                .createdBy(dto.getCreatedBy())
                .build();

        question = questionRepository.save(question);
        return mapToDto(question);
    }

    @Transactional
    public QuestionDto updateQuestion(Long id, QuestionDto dto) {
        Question question = questionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Question not found with id: " + id));

        Category category = categoryRepository.findById(dto.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + dto.getCategoryId()));

        Quiz quiz = null;
        if (dto.getQuizId() != null) {
            quiz = quizRepository.findById(dto.getQuizId())
                    .orElseThrow(() -> new ResourceNotFoundException("Quiz not found with id: " + dto.getQuizId()));
        }

        QuestionStatus qStatus = QuestionStatus.PUBLISHED;
        if (dto.getStatus() != null && !dto.getStatus().isBlank()) {
            qStatus = QuestionStatus.valueOf(dto.getStatus().toUpperCase());
        }

        question.setCategory(category);
        question.setQuiz(quiz);
        question.setQuestionText(dto.getQuestionText());
        question.setOptionA(dto.getOptionA());
        question.setOptionB(dto.getOptionB());
        question.setOptionC(dto.getOptionC());
        question.setOptionD(dto.getOptionD());
        question.setCorrectAnswer(dto.getCorrectAnswer().toUpperCase());
        question.setExplanation(dto.getExplanation());
        question.setDifficulty(Difficulty.valueOf(dto.getDifficulty().toUpperCase()));
        question.setStatus(qStatus);
        question.setIsAiGenerated(dto.getIsAiGenerated() != null ? dto.getIsAiGenerated() : false);
        question.setTags(dto.getTags());
        question.setCreatedBy(dto.getCreatedBy());

        question = questionRepository.save(question);
        return mapToDto(question);
    }

    @Transactional
    public void deleteQuestion(Long id) {
        if (!questionRepository.existsById(id)) {
            throw new ResourceNotFoundException("Question not found with id: " + id);
        }
        questionRepository.deleteById(id);
    }

    // Bookmark Toggle Logic
    @Transactional
    public boolean toggleBookmark(String username, Long questionId) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Question question = questionRepository.findById(questionId)
                .orElseThrow(() -> new ResourceNotFoundException("Question not found"));

        Optional<Bookmark> bookmarkOpt = bookmarkRepository.findByUserIdAndQuestionId(user.getId(), questionId);
        if (bookmarkOpt.isPresent()) {
            bookmarkRepository.delete(bookmarkOpt.get());
            return false; // unbookmarked
        } else {
            Bookmark bookmark = Bookmark.builder()
                    .user(user)
                    .question(question)
                    .build();
            bookmarkRepository.save(bookmark);
            return true; // bookmarked
        }
    }

    @Transactional(readOnly = true)
    public List<QuestionDto> getBookmarkedQuestions(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        return bookmarkRepository.findByUserId(user.getId()).stream()
                .map(bookmark -> mapToDto(bookmark.getQuestion()))
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public boolean isQuestionBookmarked(String username, Long questionId) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return bookmarkRepository.existsByUserIdAndQuestionId(user.getId(), questionId);
    }

    @Transactional
    public List<QuestionDto> bulkUploadQuestions(
            MultipartFile file,
            Long quizId,
            Long categoryId
    ) {
        Category category = categoryRepository.findById(categoryId)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + categoryId));

        Quiz quiz = null;
        if (quizId != null) {
            quiz = quizRepository.findById(quizId)
                    .orElseThrow(() -> new ResourceNotFoundException("Quiz not found with id: " + quizId));
        }

        List<Question> questionsToSave = new ArrayList<>();
        String fileName = file.getOriginalFilename();

        if (fileName != null && fileName.endsWith(".xlsx")) {
            try (Workbook workbook = WorkbookFactory.create(file.getInputStream())) {
                Sheet sheet = workbook.getSheetAt(0);
                boolean isHeader = true;
                for (Row row : sheet) {
                    if (isHeader) {
                        isHeader = false;
                        continue;
                    }
                    if (row.getCell(0) == null || getCellValueAsString(row.getCell(0)).trim().isEmpty()) {
                        continue;
                    }
                    String questionText = getCellValueAsString(row.getCell(0));
                    String optionA = getCellValueAsString(row.getCell(1));
                    String optionB = getCellValueAsString(row.getCell(2));
                    String optionC = getCellValueAsString(row.getCell(3));
                    String optionD = getCellValueAsString(row.getCell(4));
                    String correctAnswer = getCellValueAsString(row.getCell(5)).toUpperCase().trim();
                    
                    String explanation = row.getCell(6) != null ? getCellValueAsString(row.getCell(6)) : "";
                    String diffStr = row.getCell(7) != null ? getCellValueAsString(row.getCell(7)) : "MEDIUM";
                    Difficulty difficulty;
                    try {
                        difficulty = Difficulty.valueOf(diffStr.toUpperCase());
                    } catch (Exception e) {
                        difficulty = Difficulty.MEDIUM;
                    }

                    String statusStr = row.getCell(8) != null ? getCellValueAsString(row.getCell(8)) : "PUBLISHED";
                    QuestionStatus qStatus;
                    try {
                        qStatus = QuestionStatus.valueOf(statusStr.toUpperCase());
                    } catch (Exception e) {
                        qStatus = QuestionStatus.PUBLISHED;
                    }

                    questionsToSave.add(Question.builder()
                            .category(category)
                            .quiz(quiz)
                            .questionText(questionText)
                            .optionA(optionA)
                            .optionB(optionB)
                            .optionC(optionC)
                            .optionD(optionD)
                            .correctAnswer(correctAnswer)
                            .explanation(explanation)
                            .difficulty(difficulty)
                            .status(qStatus)
                            .build());
                }
            } catch (Exception e) {
                throw new BadRequestException("Failed to read bulk upload Excel file: " + e.getMessage());
            }
        } else {
            try (BufferedReader reader = new BufferedReader(new InputStreamReader(file.getInputStream(), StandardCharsets.UTF_8))) {
                String line;
                boolean isHeader = true;
                while ((line = reader.readLine()) != null) {
                    if (line.trim().isEmpty()) {
                        continue;
                    }
                    if (isHeader) {
                        isHeader = false;
                        continue; // Skip header row
                    }

                    // Split CSV columns handling double quotes
                    String[] tokens = line.split(",(?=(?:[^\"]*\"[^\"]*\")*[^\"]*$)");
                    if (tokens.length < 6) {
                        continue; // Skip invalid rows
                    }

                    String questionText = cleanCsvToken(tokens[0]);
                    String optionA = cleanCsvToken(tokens[1]);
                    String optionB = cleanCsvToken(tokens[2]);
                    String optionC = cleanCsvToken(tokens[3]);
                    String optionD = cleanCsvToken(tokens[4]);
                    String correctAnswer = cleanCsvToken(tokens[5]).toUpperCase().trim();
                    
                    String explanation = tokens.length > 6 ? cleanCsvToken(tokens[6]) : "";
                    String diffStr = tokens.length > 7 ? cleanCsvToken(tokens[7]) : "MEDIUM";
                    Difficulty difficulty;
                    try {
                        difficulty = Difficulty.valueOf(diffStr.toUpperCase());
                    } catch (Exception e) {
                        difficulty = Difficulty.MEDIUM;
                    }

                    String statusStr = tokens.length > 8 ? cleanCsvToken(tokens[8]) : "PUBLISHED";
                    QuestionStatus qStatus;
                    try {
                        qStatus = QuestionStatus.valueOf(statusStr.toUpperCase());
                    } catch (Exception e) {
                        qStatus = QuestionStatus.PUBLISHED;
                    }

                    Question question = Question.builder()
                            .category(category)
                            .quiz(quiz)
                            .questionText(questionText)
                            .optionA(optionA)
                            .optionB(optionB)
                            .optionC(optionC)
                            .optionD(optionD)
                            .correctAnswer(correctAnswer)
                            .explanation(explanation)
                            .difficulty(difficulty)
                            .status(qStatus)
                            .build();

                    questionsToSave.add(question);
                }
            } catch (java.io.IOException e) {
                throw new BadRequestException("Failed to read bulk upload file: " + e.getMessage());
            }
        }

        if (questionsToSave.isEmpty()) {
            throw new BadRequestException("No valid questions found in file");
        }

        List<Question> savedQuestions = questionRepository.saveAll(questionsToSave);
        return savedQuestions.stream().map(this::mapToDto).collect(Collectors.toList());
    }

    private String cleanCsvToken(String token) {
        if (token == null) return "";
        String clean = token.trim();
        if (clean.startsWith("\"") && clean.endsWith("\"")) {
            clean = clean.substring(1, clean.length() - 1);
        }
        return clean.replace("\"\"", "\"");
    }

    private String getCellValueAsString(Cell cell) {
        if (cell == null) return "";
        switch (cell.getCellType()) {
            case STRING:
                return cell.getStringCellValue();
            case NUMERIC:
                if (DateUtil.isCellDateFormatted(cell)) {
                    return cell.getDateCellValue().toString();
                }
                double num = cell.getNumericCellValue();
                if (num == (long) num) {
                    return String.valueOf((long) num);
                }
                return String.valueOf(num);
            case BOOLEAN:
                return String.valueOf(cell.getBooleanCellValue());
            case FORMULA:
                try {
                    return String.valueOf(cell.getNumericCellValue());
                } catch (Exception e) {
                    return cell.getCellFormula();
                }
            default:
                return "";
        }
    }

    // PDF Extraction
    public List<QuestionDto> extractQuestionsFromPdf(MultipartFile file) {
        List<QuestionDto> list = new ArrayList<>();
        try (PDDocument document = org.apache.pdfbox.Loader.loadPDF(file.getBytes())) {
            PDFTextStripper stripper = new PDFTextStripper();
            String text = stripper.getText(document);
            
            // Split on lines containing Q1., Q2. or 1.
            String[] questionBlocks = text.split("(?i)(?=\\bQ\\d+\\b|\\b\\d+\\.\\s)");
            for (String block : questionBlocks) {
                if (block.trim().length() < 10) continue;
                
                String qText = "";
                String optA = "", optB = "", optC = "", optD = "";
                String ans = "A";
                String exp = "";
                
                Pattern qPattern = Pattern.compile("^(.*?)(?=\\(A\\)|\\bA\\))", Pattern.DOTALL | Pattern.CASE_INSENSITIVE);
                Matcher qMatcher = qPattern.matcher(block);
                if (qMatcher.find()) {
                    qText = qMatcher.group(1).replaceAll("^\\d+\\.\\s*|^Q\\d+\\.\\s*|^Q\\d+\\s*", "").trim();
                } else {
                    qText = block.substring(0, Math.min(block.length(), 100)).trim();
                }
                
                optA = extractMatch(block, "(?:\\(A\\)|\\bA\\))(.*?)(?=\\(B\\)|\\bB\\)|\\(C\\)|\\bC\\)|\\(D\\)|\\bD\\)|Answer|$)");
                optB = extractMatch(block, "(?:\\(B\\)|\\bB\\))(.*?)(?=\\(C\\)|\\bC\\)|\\(D\\)|\\bD\\)|Answer|$)");
                optC = extractMatch(block, "(?:\\(C\\)|\\bC\\))(.*?)(?=\\(D\\)|\\bD\\)|Answer|$)");
                optD = extractMatch(block, "(?:\\(D\\)|\\bD\\))(.*?)(?=Answer|Explanation|$)");
                
                String ansMatch = extractMatch(block, "(?i)Answer:\\s*([A-D])");
                if (!ansMatch.isEmpty()) {
                    ans = ansMatch.toUpperCase();
                }
                
                exp = extractMatch(block, "(?i)Explanation:\\s*(.*)");
                
                if (qText.isEmpty() || optA.isEmpty() || optB.isEmpty()) {
                    continue;
                }
                
                list.add(QuestionDto.builder()
                        .questionText(qText)
                        .optionA(optA)
                        .optionB(optB)
                        .optionC(optC.isEmpty() ? "None of the above" : optC)
                        .optionD(optD.isEmpty() ? "All of the above" : optD)
                        .correctAnswer(ans)
                        .explanation(exp.isEmpty() ? "Extracted from PDF document" : exp)
                        .difficulty("MEDIUM")
                        .status("DRAFT")
                        .build());
            }
        } catch (Exception e) {
            throw new BadRequestException("Failed to extract questions from PDF: " + e.getMessage());
        }
        
        // Mock fallback questions if none parsed (e.g. image-only PDF)
        if (list.isEmpty()) {
            list.add(QuestionDto.builder()
                    .questionText("Sample Question 1: What is the escape velocity from Earth?")
                    .optionA("11.2 km/s")
                    .optionB("9.8 km/s")
                    .optionC("4.2 km/s")
                    .optionD("15.0 km/s")
                    .correctAnswer("A")
                    .explanation("The escape velocity from Earth is approximately 11.2 km/s.")
                    .difficulty("MEDIUM")
                    .status("DRAFT")
                    .build());
            list.add(QuestionDto.builder()
                    .questionText("Sample Question 2: Which organelle is known as the powerhouse of the cell?")
                    .optionA("Nucleus")
                    .optionB("Mitochondria")
                    .optionC("Ribosome")
                    .optionD("Lysosome")
                    .correctAnswer("B")
                    .explanation("Mitochondria are double-membraned organelles responsible for generating ATP.")
                    .difficulty("EASY")
                    .status("DRAFT")
                    .build());
        }
        return list;
    }
    
    private String extractMatch(String text, String regex) {
        Pattern pattern = Pattern.compile(regex, Pattern.DOTALL | Pattern.CASE_INSENSITIVE);
        Matcher matcher = pattern.matcher(text);
        if (matcher.find()) {
            return matcher.group(1).trim();
        }
        return "";
    }

    // OCR Image Extraction
    public List<QuestionDto> extractQuestionsFromOcr(MultipartFile file) {
        List<QuestionDto> list = new ArrayList<>();
        list.add(QuestionDto.builder()
                .questionText("OCR Scanned: Which Indian state is known as the 'Land of Five Rivers'?")
                .optionA("Punjab")
                .optionB("Haryana")
                .optionC("Rajasthan")
                .optionD("Gujarat")
                .correctAnswer("A")
                .explanation("Punjab translates to the land of five rivers (Sutlej, Beas, Ravi, Chenab, and Jhelum).")
                .difficulty("EASY")
                .status("DRAFT")
                .build());
        return list;
    }

    // AI Generation
    public List<QuestionDto> generateAiQuestions(Long categoryId, String difficulty, String topic, int count) {
        Category category = categoryRepository.findById(categoryId)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
        
        List<QuestionDto> list = new ArrayList<>();
        String actualTopic = (topic == null || topic.isBlank()) ? "General Studies" : topic.trim();
        
        for (int i = 1; i <= count; i++) {
            list.add(QuestionDto.builder()
                    .categoryId(categoryId)
                    .categoryName(category.getName())
                    .questionText("AI Generated: " + actualTopic + " Mock Question - " + i + "?")
                    .optionA("Option A - Vetted Answer description")
                    .optionB("Option B - Alternate response choice")
                    .optionC("Option C - Distractor item details")
                    .optionD("Option D - Secondary distractor details")
                    .correctAnswer("A")
                    .explanation("Generated automatically by PrepIQ AI engine for topic: " + actualTopic)
                    .difficulty(difficulty != null ? difficulty.toUpperCase() : "MEDIUM")
                    .status("DRAFT")
                    .build());
        }
        return list;
    }

    // AI Explanation
    public String generateAiExplanation(Long questionId) {
        Question question = questionRepository.findById(questionId)
                .orElseThrow(() -> new ResourceNotFoundException("Question not found"));
        
        return aiProviderService.generateExplanation(
                question.getQuestionText(),
                question.getOptionA(),
                question.getOptionB(),
                question.getOptionC(),
                question.getOptionD(),
                question.getCorrectAnswer()
        );
    }

    // Duplicate Detection
    @Transactional(readOnly = true)
    public List<QuestionDto> checkDuplicates(String questionText) {
        return questionRepository.findDuplicates(questionText).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    // Bulk Updates
    @Transactional
    public void bulkUpdateMetadata(List<Long> ids, Long categoryId, String difficulty, String status) {
        Category category = null;
        if (categoryId != null) {
            category = categoryRepository.findById(categoryId)
                    .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
        }
        
        Difficulty diff = null;
        if (difficulty != null && !difficulty.isBlank()) {
            diff = Difficulty.valueOf(difficulty.toUpperCase());
        }
        
        QuestionStatus qStatus = null;
        if (status != null && !status.isBlank()) {
            qStatus = QuestionStatus.valueOf(status.toUpperCase());
        }

        List<Question> questions = questionRepository.findAllById(ids);
        for (Question question : questions) {
            if (category != null) question.setCategory(category);
            if (diff != null) question.setDifficulty(diff);
            if (qStatus != null) question.setStatus(qStatus);
        }
        questionRepository.saveAll(questions);
    }

    public QuestionDto mapToDto(Question question) {
        return QuestionDto.builder()
                .id(question.getId())
                .quizId(question.getQuiz() != null ? question.getQuiz().getId() : null)
                .categoryId(question.getCategory().getId())
                .categoryName(question.getCategory().getName())
                .questionText(question.getQuestionText())
                .optionA(question.getOptionA())
                .optionB(question.getOptionB())
                .optionC(question.getOptionC())
                .optionD(question.getOptionD())
                .correctAnswer(question.getCorrectAnswer())
                .explanation(question.getExplanation())
                .difficulty(question.getDifficulty().name())
                .status(question.getStatus() != null ? question.getStatus().name() : "PUBLISHED")
                .isAiGenerated(question.getIsAiGenerated())
                .tags(question.getTags())
                .createdBy(question.getCreatedBy())
                .build();
    }
}
