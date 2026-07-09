package com.prepiq.service;

import com.prepiq.dto.AnalyticsDto;
import com.prepiq.dto.AchievementDto;
import com.prepiq.entity.Category;
import com.prepiq.entity.Result;
import com.prepiq.entity.User;
import com.prepiq.exception.ResourceNotFoundException;
import com.prepiq.repository.ResultRepository;
import com.prepiq.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.TextStyle;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AnalyticsService {

    private final ResultRepository resultRepository;
    private final UserRepository userRepository;
    private final LeaderboardService leaderboardService;


    @Transactional(readOnly = true)
    public AnalyticsDto getUserAnalytics(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        List<Result> results = resultRepository.findByUserId(user.getId());
        int dailyTarget = user.getDailyTargetQuestions() != null ? user.getDailyTargetQuestions() : 15;

        if (results.isEmpty()) {
            int nationalRank = leaderboardService.getUserNationalRank(user.getId(), com.prepiq.entity.RankingType.ALL_TIME);
            int stateRank = user.getState() != null ? leaderboardService.getUserStateRank(user.getId(), user.getState().getId(), com.prepiq.entity.RankingType.ALL_TIME) : 0;
            int districtRank = user.getDistrict() != null ? leaderboardService.getUserDistrictRank(user.getId(), user.getDistrict().getId(), com.prepiq.entity.RankingType.ALL_TIME) : 0;

            Map<String, Double> emptyReadiness = new HashMap<>();
            emptyReadiness.put("SSC", 35.0);
            emptyReadiness.put("Banking", 25.0);
            emptyReadiness.put("Railway", 45.0);
            emptyReadiness.put("UPSC", 15.0);

            return AnalyticsDto.builder()
                    .accuracyPercentage(0.0)
                    .totalQuizzesAttempted(0L)
                    .totalQuestionsAttempted(0)
                    .dailyStreak(user.getDailyStreak())
                    .strongTopics(Collections.emptyList())
                    .weakTopics(Collections.emptyList())
                    .weeklyProgress(new HashMap<>())
                    .monthlyProgress(new HashMap<>())
                    .categoryWiseQuizzes(new HashMap<>())
                    .nationalRank(nationalRank)
                    .stateRank(stateRank)
                    .districtRank(districtRank)
                    .stateName(user.getState() != null ? user.getState().getName() : "N/A")
                    .districtName(user.getDistrict() != null ? user.getDistrict().getName() : "N/A")
                    .examReadiness(emptyReadiness)
                    .categoryAccuracies(new HashMap<>())
                    .achievements(calculateAchievements(user, results, 0.0, 0))
                    .questionsAttemptedToday(0)
                    .dailyTargetQuestions(dailyTarget)
                    .build();
        }

        // 1. Core aggregates
        double totalAccuracySum = 0.0;
        int totalQuestionsAttempted = 0;
        for (Result r : results) {
            totalAccuracySum += r.getAccuracy();
            totalQuestionsAttempted += (r.getCorrectAnswers() + r.getWrongAnswers());
        }
        double avgAccuracy = totalAccuracySum / results.size();
        long totalQuizzes = results.size();

        // 2. Category-wise accuracy map
        Map<String, List<Double>> categoryAccuracies = new HashMap<>();
        Map<String, Integer> categoryCounts = new HashMap<>();
        for (Result r : results) {
            String catName = r.getQuiz().getCategory().getName();
            categoryAccuracies.computeIfAbsent(catName, k -> new ArrayList<>()).add(r.getAccuracy());
            categoryCounts.put(catName, categoryCounts.getOrDefault(catName, 0) + 1);
        }

        List<String> strongTopics = new ArrayList<>();
        List<String> weakTopics = new ArrayList<>();
        Map<String, Double> categoryAccuraciesAvg = new HashMap<>();
        for (Map.Entry<String, List<Double>> entry : categoryAccuracies.entrySet()) {
            double avgCatAccuracy = entry.getValue().stream().mapToDouble(Double::doubleValue).average().orElse(0.0);
            categoryAccuraciesAvg.put(entry.getKey(), Math.round(avgCatAccuracy * 10.0) / 10.0);
            if (avgCatAccuracy >= 70.0) {
                strongTopics.add(entry.getKey());
            } else {
                weakTopics.add(entry.getKey());
            }
        }

        // 3. Weekly Progress (last 7 days)
        Map<String, Double> weeklyProgress = new LinkedHashMap<>();
        LocalDate today = LocalDate.now();
        for (int i = 6; i >= 0; i--) {
            LocalDate date = today.minusDays(i);
            String dayName = date.getDayOfWeek().getDisplayName(TextStyle.SHORT, Locale.ENGLISH);
            
            double dayAvgScore = results.stream()
                    .filter(r -> r.getSubmissionDate().toLocalDate().equals(date))
                    .mapToDouble(Result::getScore)
                    .average()
                    .orElse(0.0);
            weeklyProgress.put(dayName, dayAvgScore);
        }

        // 4. Monthly Progress (last 4 weeks)
        Map<String, Double> monthlyProgress = new LinkedHashMap<>();
        for (int i = 3; i >= 0; i--) {
            LocalDate start = today.minusWeeks(i + 1).plusDays(1);
            LocalDate end = today.minusWeeks(i);
            String weekLabel = "Week " + (4 - i);
            
            double weekAvgScore = results.stream()
                    .filter(r -> {
                        LocalDate subDate = r.getSubmissionDate().toLocalDate();
                        return (subDate.isAfter(start) || subDate.equals(start)) && 
                               (subDate.isBefore(end) || subDate.equals(end));
                    })
                    .mapToDouble(Result::getScore)
                    .average()
                    .orElse(0.0);
            monthlyProgress.put(weekLabel, weekAvgScore);
        }

        int nationalRank = leaderboardService.getUserNationalRank(user.getId(), com.prepiq.entity.RankingType.ALL_TIME);
        int stateRank = user.getState() != null ? leaderboardService.getUserStateRank(user.getId(), user.getState().getId(), com.prepiq.entity.RankingType.ALL_TIME) : 0;
        int districtRank = user.getDistrict() != null ? leaderboardService.getUserDistrictRank(user.getId(), user.getDistrict().getId(), com.prepiq.entity.RankingType.ALL_TIME) : 0;

        // Calculate questions attempted today
        int questionsAttemptedToday = 0;
        for (Result r : results) {
            if (r.getSubmissionDate().toLocalDate().isEqual(today)) {
                questionsAttemptedToday += (r.getCorrectAnswers() + r.getWrongAnswers());
            }
        }

        return AnalyticsDto.builder()
                .accuracyPercentage(avgAccuracy)
                .totalQuizzesAttempted(totalQuizzes)
                .totalQuestionsAttempted(totalQuestionsAttempted)
                .dailyStreak(user.getDailyStreak())
                .strongTopics(strongTopics)
                .weakTopics(weakTopics)
                .weeklyProgress(weeklyProgress)
                .monthlyProgress(monthlyProgress)
                .categoryWiseQuizzes(categoryCounts)
                .nationalRank(nationalRank)
                .stateRank(stateRank)
                .districtRank(districtRank)
                .stateName(user.getState() != null ? user.getState().getName() : "N/A")
                .districtName(user.getDistrict() != null ? user.getDistrict().getName() : "N/A")
                .examReadiness(calculateExamReadiness(categoryAccuraciesAvg, results))
                .categoryAccuracies(categoryAccuraciesAvg)
                .achievements(calculateAchievements(user, results, avgAccuracy, totalQuestionsAttempted))
                .questionsAttemptedToday(questionsAttemptedToday)
                .dailyTargetQuestions(dailyTarget)
                .build();
    }

    private Map<String, Double> calculateExamReadiness(Map<String, Double> categoryAccuracies, List<Result> results) {
        Map<String, Double> readinessMap = new HashMap<>();
        String[] exams = {"SSC", "Banking", "Railway", "UPSC"};
        
        for (String exam : exams) {
            List<Result> examResults = results.stream()
                .filter(r -> r.getQuiz().getCategory().getName().toLowerCase().contains(exam.toLowerCase()))
                .collect(Collectors.toList());
                
            double avgAccuracy = examResults.stream()
                .mapToDouble(Result::getAccuracy)
                .average()
                .orElse(0.0);
                
            double score;
            if (examResults.isEmpty()) {
                if (exam.equals("SSC")) score = 35.0;
                else if (exam.equals("Banking")) score = 25.0;
                else if (exam.equals("Railway")) score = 45.0;
                else score = 15.0;
            } else {
                double countBonus = Math.min(examResults.size() * 5.0, 30.0);
                double accuracyBonus = avgAccuracy * 0.35;
                score = Math.min(100.0, 35.0 + countBonus + accuracyBonus);
            }
            readinessMap.put(exam, Math.round(score * 10.0) / 10.0);
        }
        return readinessMap;
    }

    private List<AchievementDto> calculateAchievements(User user, List<Result> results, double avgAccuracy, int totalQuestionsAttempted) {
        List<AchievementDto> badges = new ArrayList<>();
        int attemptsCount = results.size();
        int streak = user.getDailyStreak() != null ? user.getDailyStreak() : 0;
        
        badges.add(AchievementDto.builder()
            .id("first_blood")
            .name("First Blood")
            .description("Complete your very first mock test attempt.")
            .icon("🎯")
            .unlocked(attemptsCount >= 1)
            .unlockCriteria("Attempt 1 mock quiz")
            .progress(Math.min(attemptsCount, 1) + "/1")
            .build());
            
        badges.add(AchievementDto.builder()
            .id("dedicated_aspirant")
            .name("Dedicated Aspirant")
            .description("Consistently practicing to build core strength.")
            .icon("📚")
            .unlocked(attemptsCount >= 5)
            .unlockCriteria("Attempt 5 mock quizzes")
            .progress(Math.min(attemptsCount, 5) + "/5")
            .build());
            
        badges.add(AchievementDto.builder()
            .id("mock_master")
            .name("Mock Master")
            .description("Achieve high experience across multiple exam formats.")
            .icon("👑")
            .unlocked(attemptsCount >= 10)
            .unlockCriteria("Attempt 10 mock quizzes")
            .progress(Math.min(attemptsCount, 10) + "/10")
            .build());

        badges.add(AchievementDto.builder()
            .id("streak_starter")
            .name("Streak Starter")
            .description("Maintain a study streak for 3 consecutive days.")
            .icon("🔥")
            .unlocked(streak >= 3)
            .unlockCriteria("Maintain 3-day practice streak")
            .progress(Math.min(streak, 3) + "/3")
            .build());

        badges.add(AchievementDto.builder()
            .id("on_fire")
            .name("On Fire")
            .description("Reach a 7-day study streak. Incredible dedication!")
            .icon("⚡")
            .unlocked(streak >= 7)
            .unlockCriteria("Maintain 7-day practice streak")
            .progress(Math.min(streak, 7) + "/7")
            .build());

        badges.add(AchievementDto.builder()
            .id("consistent_scholar")
            .name("Consistent Scholar")
            .description("Keep the heat alive for 15 days. Unstoppable!")
            .icon("🛡️")
            .unlocked(streak >= 15)
            .unlockCriteria("Maintain 15-day practice streak")
            .progress(Math.min(streak, 15) + "/15")
            .build());

        badges.add(AchievementDto.builder()
            .id("accuracy_elite")
            .name("Accuracy Elite")
            .description("Maintain an average accuracy above 80%.")
            .icon("🎓")
            .unlocked(attemptsCount >= 3 && avgAccuracy >= 80.0)
            .unlockCriteria("Averaging >= 80% accuracy across at least 3 attempts")
            .progress(attemptsCount >= 3 ? Math.round(avgAccuracy) + "% accuracy" : attemptsCount + "/3 attempts")
            .build());

        boolean hasCenturion = results.stream().anyMatch(r -> r.getAccuracy() >= 100.0);
        badges.add(AchievementDto.builder()
            .id("centurion")
            .name("Centurion")
            .description("Score a perfect 100% accuracy in any mock test.")
            .icon("💯")
            .unlocked(hasCenturion)
            .unlockCriteria("Achieve 100% accuracy in 1 quiz")
            .progress(hasCenturion ? "Perfect quiz completed!" : "0/1 perfect quiz")
            .build());

        boolean hasNightAttempt = results.stream().anyMatch(r -> {
            int hour = r.getSubmissionDate().getHour();
            return hour >= 23 || hour <= 4;
        });
        badges.add(AchievementDto.builder()
            .id("night_owl")
            .name("Night Owl")
            .description("Attempt a quiz late at night (11 PM - 4 AM).")
            .icon("🦉")
            .unlocked(hasNightAttempt)
            .unlockCriteria("Submit any quiz during late hours")
            .progress(hasNightAttempt ? "Night quiz completed!" : "0/1 quiz")
            .build());

        return badges;
    }
}
