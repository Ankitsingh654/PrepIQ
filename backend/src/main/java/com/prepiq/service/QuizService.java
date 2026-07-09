package com.prepiq.service;

import com.prepiq.dto.QuestionDto;
import com.prepiq.dto.QuizDto;
import com.prepiq.entity.Category;
import com.prepiq.entity.Difficulty;
import com.prepiq.entity.Question;
import com.prepiq.entity.Quiz;
import com.prepiq.entity.State;
import com.prepiq.entity.User;
import com.prepiq.exception.ResourceNotFoundException;
import com.prepiq.exception.BadRequestException;
import com.prepiq.repository.CategoryRepository;
import com.prepiq.repository.QuestionRepository;
import com.prepiq.repository.QuizRepository;
import com.prepiq.repository.StateRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.apache.poi.ss.usermodel.*;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class QuizService {

    private final QuizRepository quizRepository;
    private final CategoryRepository categoryRepository;
    private final QuestionRepository questionRepository;
    private final StateRepository stateRepository;
    private final com.prepiq.repository.UserRepository userRepository;
    private final com.prepiq.repository.ResultRepository resultRepository;
    private final com.prepiq.repository.UserSubscriptionRepository userSubscriptionRepository;

    @Transactional(readOnly = true)
    public List<QuizDto> getRecommendedQuizzes(String username, Long stateId) {
        User user = userRepository.findByUsername(username).orElse(null);
        if (user == null) {
            return getAllQuizzes(stateId).stream().limit(3).collect(Collectors.toList());
        }

        List<com.prepiq.entity.Result> results = resultRepository.findByUserId(user.getId());
        if (results.isEmpty()) {
            return getAllQuizzes(stateId).stream().limit(3).collect(Collectors.toList());
        }

        Map<Long, List<Double>> categoryAccuracies = new java.util.HashMap<>();
        for (com.prepiq.entity.Result r : results) {
            Long catId = r.getQuiz().getCategory().getId();
            categoryAccuracies.computeIfAbsent(catId, k -> new java.util.ArrayList<>()).add(r.getAccuracy());
        }

        java.util.Set<Long> weakCategoryIds = new java.util.HashSet<>();
        for (Map.Entry<Long, List<Double>> entry : categoryAccuracies.entrySet()) {
            double avg = entry.getValue().stream().mapToDouble(Double::doubleValue).average().orElse(0.0);
            if (avg < 70.0) {
                weakCategoryIds.add(entry.getKey());
            }
        }

        List<Quiz> recommended = new java.util.ArrayList<>();
        if (!weakCategoryIds.isEmpty()) {
            for (Long catId : weakCategoryIds) {
                List<Quiz> quizzes = quizRepository.findByCategoryIdFiltered(catId, stateId);
                for (Quiz q : quizzes) {
                    boolean highAttempt = results.stream()
                        .anyMatch(r -> r.getQuiz().getId().equals(q.getId()) && r.getAccuracy() >= 75.0);
                    if (!highAttempt) {
                        recommended.add(q);
                    }
                }
            }
        }

        if (recommended.size() < 3) {
            List<Quiz> allQuizzes = quizRepository.findAllQuizzes(stateId);
            for (Quiz q : allQuizzes) {
                if (!recommended.contains(q) && recommended.size() < 3) {
                    recommended.add(q);
                }
            }
        }

        return recommended.stream()
                .limit(3)
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<QuizDto> getAllQuizzes(Long stateId) {
        return quizRepository.findAllQuizzes(stateId).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<QuizDto> getQuizzesByCategory(String categorySlug, Long stateId) {
        Category category = categoryRepository.findBySlug(categorySlug)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with slug: " + categorySlug));
        return quizRepository.findByCategoryIdFiltered(category.getId(), stateId).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<QuizDto> getQuizzesByDifficulty(String difficulty) {
        return quizRepository.findByDifficulty(Difficulty.valueOf(difficulty.toUpperCase())).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public QuizDto getQuizById(Long id) {
        Quiz quiz = quizRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Quiz not found with id: " + id));

        // Enforce premium access check
        String username = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (quiz.isPremium() && !user.getRole().name().equals("ADMIN")) {
            List<com.prepiq.entity.UserSubscription> active = userSubscriptionRepository.findActiveSubscriptions(user.getId(), java.time.LocalDateTime.now());
            if (active.isEmpty()) {
                throw new BadRequestException("PREMIUM_REQUIRED: A premium subscription plan is required to access this mock test.");
            }
        }

        QuizDto dto = mapToDto(quiz);
        
        // Include questions
        List<Question> questions = questionRepository.findByQuizId(id);
        dto.setQuestions(questions.stream().map(this::mapQuestionToDto).collect(Collectors.toList()));
        return dto;
    }

    @Transactional
    public QuizDto createQuiz(QuizDto dto) {
        Category category = categoryRepository.findById(dto.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + dto.getCategoryId()));

        State state = null;
        if (dto.isStateSpecific() && dto.getStateId() != null) {
            state = stateRepository.findById(dto.getStateId())
                    .orElseThrow(() -> new ResourceNotFoundException("State not found"));
        }

        Quiz quiz = Quiz.builder()
                .title(dto.getTitle())
                .description(dto.getDescription())
                .category(category)
                .difficulty(Difficulty.valueOf(dto.getDifficulty().toUpperCase()))
                .durationMinutes(dto.getDurationMinutes())
                .positiveMarks(dto.getPositiveMarks())
                .negativeMarks(dto.getNegativeMarks())
                .isStateSpecific(dto.isStateSpecific())
                .isPremium(dto.isPremium())
                .state(state)
                .build();

        quiz = quizRepository.save(quiz);
        return mapToDto(quiz);
    }

    @Transactional
    public QuizDto updateQuiz(Long id, QuizDto dto) {
        Quiz quiz = quizRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Quiz not found with id: " + id));

        Category category = categoryRepository.findById(dto.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + dto.getCategoryId()));

        quiz.setTitle(dto.getTitle());
        quiz.setDescription(dto.getDescription());
        quiz.setCategory(category);
        quiz.setDifficulty(Difficulty.valueOf(dto.getDifficulty().toUpperCase()));
        quiz.setDurationMinutes(dto.getDurationMinutes());
        quiz.setPositiveMarks(dto.getPositiveMarks());
        quiz.setNegativeMarks(dto.getNegativeMarks());
        quiz.setStateSpecific(dto.isStateSpecific());
        quiz.setPremium(dto.isPremium());

        State state = null;
        if (dto.isStateSpecific() && dto.getStateId() != null) {
            state = stateRepository.findById(dto.getStateId())
                    .orElseThrow(() -> new ResourceNotFoundException("State not found"));
        }
        quiz.setState(state);

        quiz = quizRepository.save(quiz);
        return mapToDto(quiz);
    }

    @Transactional
    public void deleteQuiz(Long id) {
        if (!quizRepository.existsById(id)) {
            throw new ResourceNotFoundException("Quiz not found with id: " + id);
        }
        
        // Remove relationships in questions before deleting quiz
        List<Question> questions = questionRepository.findByQuizId(id);
        for (Question question : questions) {
            question.setQuiz(null);
            questionRepository.save(question);
        }
        
        quizRepository.deleteById(id);
    }

    @Transactional
    public QuizDto cloneQuiz(Long id) {
        Quiz original = quizRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Quiz not found with id: " + id));

        Quiz clone = Quiz.builder()
                .title(original.getTitle() + " - Copy")
                .description(original.getDescription())
                .category(original.getCategory())
                .difficulty(original.getDifficulty())
                .durationMinutes(original.getDurationMinutes())
                .positiveMarks(original.getPositiveMarks())
                .negativeMarks(original.getNegativeMarks())
                .build();

        clone = quizRepository.save(clone);

        List<Question> questions = questionRepository.findByQuizId(id);
        List<Question> clonedQuestions = new java.util.ArrayList<>();
        for (Question q : questions) {
            clonedQuestions.add(Question.builder()
                    .category(q.getCategory())
                    .quiz(clone)
                    .questionText(q.getQuestionText())
                    .optionA(q.getOptionA())
                    .optionB(q.getOptionB())
                    .optionC(q.getOptionC())
                    .optionD(q.getOptionD())
                    .correctAnswer(q.getCorrectAnswer())
                    .explanation(q.getExplanation())
                    .difficulty(q.getDifficulty())
                    .status(q.getStatus())
                    .build());
        }
        if (!clonedQuestions.isEmpty()) {
            questionRepository.saveAll(clonedQuestions);
        }

        return mapToDto(clone);
    }

    public QuizDto mapToDto(Quiz quiz) {
        int count = questionRepository.findByQuizId(quiz.getId()).size();
        return QuizDto.builder()
                .id(quiz.getId())
                .title(quiz.getTitle())
                .description(quiz.getDescription())
                .categoryId(quiz.getCategory().getId())
                .categoryName(quiz.getCategory().getName())
                .difficulty(quiz.getDifficulty().name())
                .durationMinutes(quiz.getDurationMinutes())
                .positiveMarks(quiz.getPositiveMarks())
                .negativeMarks(quiz.getNegativeMarks())
                .questionCount(count)
                .isStateSpecific(quiz.isStateSpecific())
                .isPremium(quiz.isPremium())
                .stateId(quiz.getState() != null ? quiz.getState().getId() : null)
                .stateName(quiz.getState() != null ? quiz.getState().getName() : null)
                .build();
    }

    private QuestionDto mapQuestionToDto(Question question) {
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
                .build();
    }

    @Transactional
    public List<QuizDto> bulkUploadQuizzes(MultipartFile file) {
        List<Quiz> quizzesToSave = new java.util.ArrayList<>();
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
                    String title = getCellValueAsString(row.getCell(0));
                    String description = row.getCell(1) != null ? getCellValueAsString(row.getCell(1)) : "";
                    String categoryName = getCellValueAsString(row.getCell(2));
                    String diffStr = row.getCell(3) != null ? getCellValueAsString(row.getCell(3)) : "MEDIUM";
                    int duration = row.getCell(4) != null ? (int) Double.parseDouble(getCellValueAsString(row.getCell(4))) : 15;
                    double positiveMarks = row.getCell(5) != null ? Double.parseDouble(getCellValueAsString(row.getCell(5))) : 2.0;
                    double negativeMarks = row.getCell(6) != null ? Double.parseDouble(getCellValueAsString(row.getCell(6))) : 0.5;

                    Category category = lookupCategory(categoryName);
                    if (category == null) {
                        throw new BadRequestException("Category not found: " + categoryName);
                    }

                    quizzesToSave.add(Quiz.builder()
                            .title(title)
                            .description(description)
                            .category(category)
                            .difficulty(Difficulty.valueOf(diffStr.toUpperCase()))
                            .durationMinutes(duration)
                            .positiveMarks(positiveMarks)
                            .negativeMarks(negativeMarks)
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
                    if (line.trim().isEmpty()) continue;
                    if (isHeader) {
                        isHeader = false;
                        continue;
                    }
                    String[] tokens = line.split(",(?=(?:[^\"]*\"[^\"]*\")*[^\"]*$)");
                    if (tokens.length < 3) continue;
                    
                    String title = cleanCsvToken(tokens[0]);
                    String description = tokens.length > 1 ? cleanCsvToken(tokens[1]) : "";
                    String categoryName = cleanCsvToken(tokens[2]);
                    String diffStr = tokens.length > 3 ? cleanCsvToken(tokens[3]) : "MEDIUM";
                    int duration = tokens.length > 4 ? Integer.parseInt(cleanCsvToken(tokens[4])) : 15;
                    double positiveMarks = tokens.length > 5 ? Double.parseDouble(cleanCsvToken(tokens[5])) : 2.0;
                    double negativeMarks = tokens.length > 6 ? Double.parseDouble(cleanCsvToken(tokens[6])) : 0.5;

                    Category category = lookupCategory(categoryName);
                    if (category == null) {
                        throw new BadRequestException("Category not found: " + categoryName);
                    }

                    quizzesToSave.add(Quiz.builder()
                            .title(title)
                            .description(description)
                            .category(category)
                            .difficulty(Difficulty.valueOf(diffStr.toUpperCase()))
                            .durationMinutes(duration)
                            .positiveMarks(positiveMarks)
                            .negativeMarks(negativeMarks)
                            .build());
                }
            } catch (Exception e) {
                throw new BadRequestException("Failed to read bulk upload CSV file: " + e.getMessage());
            }
        }

        if (quizzesToSave.isEmpty()) {
            throw new BadRequestException("No valid quizzes found in file");
        }

        List<Quiz> savedQuizzes = quizRepository.saveAll(quizzesToSave);
        return savedQuizzes.stream().map(this::mapToDto).collect(Collectors.toList());
    }

    private Category lookupCategory(String categoryName) {
        if (categoryName == null || categoryName.trim().isEmpty()) return null;
        java.util.Optional<Category> opt = categoryRepository.findByName(categoryName.trim());
        if (opt.isPresent()) return opt.get();
        try {
            Long id = java.lang.Long.parseLong(categoryName.trim());
            return categoryRepository.findById(id).orElse(null);
        } catch (NumberFormatException e) {
            return null;
        }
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
}
