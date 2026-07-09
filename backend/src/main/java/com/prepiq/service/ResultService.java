package com.prepiq.service;

import com.prepiq.dto.ResultResponse;
import com.prepiq.dto.ResultSubmissionDto;
import com.prepiq.entity.*;
import com.prepiq.exception.ResourceNotFoundException;
import com.prepiq.repository.QuestionRepository;
import com.prepiq.repository.QuizRepository;
import com.prepiq.repository.ResultRepository;
import com.prepiq.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ResultService {

    private final ResultRepository resultRepository;
    private final QuizRepository quizRepository;
    private final UserRepository userRepository;
    private final QuestionRepository questionRepository;
    private final LeaderboardService leaderboardService;
    private final AuthService authService;
    private final AiCoachService aiCoachService;

    @Transactional
    public ResultResponse submitQuiz(String username, ResultSubmissionDto submission) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Quiz quiz = quizRepository.findById(submission.getQuizId())
                .orElseThrow(() -> new ResourceNotFoundException("Quiz not found"));

        List<Question> questions = questionRepository.findByQuizId(quiz.getId());

        int correctAnswers = 0;
        int wrongAnswers = 0;
        int attempted = 0;
        
        Map<Long, Boolean> evaluations = new HashMap<>();

        Map<Long, String> userAnswers = submission.getAnswers();
        if (userAnswers == null) {
            userAnswers = new HashMap<>();
        }

        for (Question question : questions) {
            String submittedAns = userAnswers.get(question.getId());
            if (submittedAns != null && !submittedAns.trim().isEmpty()) {
                attempted++;
                boolean isCorrect = question.getCorrectAnswer().trim().equalsIgnoreCase(submittedAns.trim());
                evaluations.put(question.getId(), isCorrect);
                if (isCorrect) {
                    correctAnswers++;
                } else {
                    wrongAnswers++;
                }
            } else {
                evaluations.put(question.getId(), false);
            }
        }

        // Calculate score with negative marking
        double positive = quiz.getPositiveMarks();
        double negative = quiz.getNegativeMarks();
        double score = (correctAnswers * positive) - (wrongAnswers * negative);
        // Avoid negative total score in dashboard representation if preferred, or allow negative
        
        double accuracy = attempted > 0 ? ((double) correctAnswers / attempted) * 100.0 : 0.0;

        // Save result
        Result result = Result.builder()
                .user(user)
                .quiz(quiz)
                .score(score)
                .accuracy(accuracy)
                .correctAnswers(correctAnswers)
                .wrongAnswers(wrongAnswers)
                .timeTakenSeconds(submission.getTimeTakenSeconds())
                .build();

        result = resultRepository.save(result);

        // Update user daily streak on activity
        authService.updateStreak(user);
        userRepository.save(user);

        // Update leaderboard scores for user
        leaderboardService.updateUserLeaderboard(user, score);

        // Generate AI Coach feedback
        try {
            aiCoachService.generateFeedback(result);
        } catch (Exception e) {
            // Log and allow submission to proceed if AI generation is rate-limited or fails
        }

        return mapToResponse(result, questions.size(), evaluations);
    }

    @Transactional(readOnly = true)
    public List<ResultResponse> getUserResults(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        return resultRepository.findByUserIdOrderBySubmissionDateDesc(user.getId()).stream()
                .map(r -> mapToResponse(r, questionRepository.findByQuizId(r.getQuiz().getId()).size(), null))
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public ResultResponse getResultById(Long id) {
        Result result = resultRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Result details not found"));
        
        int totalQuestions = questionRepository.findByQuizId(result.getQuiz().getId()).size();
        return mapToResponse(result, totalQuestions, null);
    }

    @Transactional(readOnly = true)
    public List<ResultResponse> getQuizSubmissions(Long quizId) {
        return resultRepository.findByQuizId(quizId).stream()
                .map(r -> mapToResponse(r, questionRepository.findByQuizId(r.getQuiz().getId()).size(), null))
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<ResultResponse> getAllResults() {
        return resultRepository.findAll().stream()
                .map(r -> mapToResponse(r, questionRepository.findByQuizId(r.getQuiz().getId()).size(), null))
                .collect(Collectors.toList());
    }

    private ResultResponse mapToResponse(Result r, int totalQuestions, Map<Long, Boolean> evaluations) {
        return ResultResponse.builder()
                .id(r.getId())
                .quizId(r.getQuiz().getId())
                .quizTitle(r.getQuiz().getTitle())
                .categoryName(r.getQuiz().getCategory().getName())
                .score(r.getScore())
                .accuracy(r.getAccuracy())
                .correctAnswers(r.getCorrectAnswers())
                .wrongAnswers(r.getWrongAnswers())
                .timeTakenSeconds(r.getTimeTakenSeconds())
                .submissionDate(r.getSubmissionDate().format(DateTimeFormatter.ISO_LOCAL_DATE_TIME))
                .totalQuestions(totalQuestions)
                .positiveMarks(r.getQuiz().getPositiveMarks())
                .negativeMarks(r.getQuiz().getNegativeMarks())
                .questionEvaluations(evaluations)
                .build();
    }
}
