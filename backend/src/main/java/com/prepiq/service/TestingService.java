package com.prepiq.service;

import com.prepiq.dto.SeedingResultDto;
import com.prepiq.dto.StressTestResultDto;
import com.prepiq.entity.*;
import com.prepiq.exception.BadRequestException;
import com.prepiq.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TestingService {

    private final UserRepository userRepository;
    private final StateRepository stateRepository;
    private final DistrictRepository districtRepository;
    private final QuizRepository quizRepository;
    private final ResultRepository resultRepository;
    private final LeaderboardRepository leaderboardRepository;
    private final LeaderboardService leaderboardService;
    private final PasswordEncoder passwordEncoder;
    private final AiCoachFeedbackRepository aiCoachFeedbackRepository;
    private final UserSubscriptionRepository userSubscriptionRepository;
    private final CurrentAffairsRepository currentAffairsRepository;
    private final AnalyticsService analyticsService;
    private final AiCoachService aiCoachService;

    private static final String[] DUMMY_NAMES = {
        "Amit Sharma", "Pooja Patel", "Rohan Gupta", "Deepa Roy", "Siddharth Verma", 
        "Ananya Singh", "Vikram Rathore", "Neha Sharma", "Rajesh Kumar", "Sunita Devi",
        "Aarav Mehta", "Ishaan Joshi", "Kavita Rao", "Aditya Mishra", "Priyanka Sen",
        "Rahul Prasad", "Sneha Reddy", "Arjun Nair", "Kriti Sanon", "Varun Dhawan",
        "Vijay Kumar", "Sanjay Dutt", "Meera Nair", "Suresh Raina", "Karan Johar",
        "Alia Bhatt", "Ranbir Kapoor", "Deepika Padukone", "Ranveer Singh", "Katrina Kaif",
        "Abhishek Bachchan", "Aishwarya Rai", "Salman Khan", "Shah Rukh Khan", "Aamir Khan",
        "Madhuri Dixit", "Kajol Devgan", "Juhi Chawla", "Preity Zinta", "Rani Mukerji",
        "Kareena Kapoor", "Priyanka Chopra", "Anushka Sharma", "Sonam Kapoor", "Shraddha Kapoor",
        "Parineeti Chopra", "Bhumi Pednekar", "Taapsee Pannu", "Yami Gautam", "Kiara Advani",
        "Aman Verma", "Ravi Shankar", "Mohit Pandey", "Swati Mishra", "Divya Choudhary",
        "Ritu Sen", "Vivek Yadav", "Nikhil Joshi", "Gaurav Gupta", "Shweta Tiwari",
        "Anjali Singh", "Rakesh Ranjan", "Manoj Bajpayee", "Ajay Devgn", "Kiran Rao",
        "Jyoti Sharma", "Preeti Zinta", "Sunil Dutt", "Anil Kapoor", "Sandeep Singh",
        "Deepak Chaurasia", "Raj Malhotra", "Vikash Anand", "Alok Nath", "Pawan Kalyan",
        "Harish Rawat", "Tarun Gogoi", "Jatin Sarna", "Nisha Kothari", "Rupali Ganguly",
        "Kunal Kapoor", "Sumit Vyas", "Mayank Agarwal", "Abhay Deol", "Dinesh Karthik",
        "Kailash Kher", "Ashok Kumar", "Vinay Pathak", "Pradeep Kumar", "Suman Kalyanpur",
        "Rita Bahuguna", "Seema Biswas", "Rekha Ganesan", "Anita Desai", "Geeta Phogat",
        "Babita Kumari", "Komal Sharma", "Poonam Dhillon", "Shashi Tharoor", "Neerja Bhanot"
    };

    private static final String[] EXAMS = {"BPSC", "UPPCS", "SSC", "Railway", "Banking"};

    @Value("${app.testing.enabled:false}")
    private boolean testingEnabled;

    private void assertTestingEnabled() {
        if (!testingEnabled) {
            throw new BadRequestException("Testing endpoints are disabled in this environment. Set TESTING_ENABLED=true to activate.");
        }
    }

    @Transactional
    public SeedingResultDto seedTestData() {
        assertTestingEnabled();
        // 1. Clean existing dummy users, AI feedbacks, and subscriptions to avoid duplication
        List<User> existingDummies = userRepository.findAll().stream()
                .filter(u -> u.getUsername().startsWith("dummy_aspirant_"))
                .collect(Collectors.toList());
        for (User dummy : existingDummies) {
            // Delete associated AI Coach feedback first
            List<AiCoachFeedback> feedbacks = aiCoachFeedbackRepository.findByUserIdOrderByCreatedAtDesc(dummy.getId());
            aiCoachFeedbackRepository.deleteAll(feedbacks);

            // Delete associated subscriptions
            List<UserSubscription> subscriptions = userSubscriptionRepository.findByUserIdOrderByExpiryDateDesc(dummy.getId());
            userSubscriptionRepository.deleteAll(subscriptions);

            // Delete associated results and leaderboards first to avoid referential integrity issues
            resultRepository.deleteByUserId(dummy.getId());
            for (RankingType type : RankingType.values()) {
                leaderboardRepository.findByUserIdAndRankingType(dummy.getId(), type)
                        .ifPresent(leaderboardRepository::delete);
            }
            userRepository.delete(dummy);
        }

        // Seed Current Affairs data
        seedCurrentAffairsData();

        // 2. Fetch Target States
        List<State> targetStates = new ArrayList<>();
        String[] stateNames = {"Bihar", "Uttar Pradesh", "Jharkhand", "Rajasthan"};
        for (String stateName : stateNames) {
            stateRepository.findByName(stateName).ifPresent(targetStates::add);
        }

        if (targetStates.isEmpty()) {
            throw new IllegalStateException("Required states (Bihar, UP, Jharkhand, Rajasthan) are not seeded in the database. Run basic seeder first.");
        }

        // Map states to their districts
        Map<Long, List<District>> stateDistrictsMap = new HashMap<>();
        for (State state : targetStates) {
            List<District> districts = districtRepository.findByStateId(state.getId());
            if (districts.isEmpty()) {
                throw new IllegalStateException("No districts found for state: " + state.getName());
            }
            stateDistrictsMap.put(state.getId(), districts);
        }

        // Fetch at least one quiz to associate results with
        List<Quiz> quizzes = quizRepository.findAll();
        if (quizzes.isEmpty()) {
            throw new IllegalStateException("No quizzes found in the database to link results. Please seed categories and quizzes first.");
        }

        Random random = new Random();
        List<User> createdUsers = new ArrayList<>();
        int resultsCreatedCount = 0;

        // 3. Generate 100 Users
        for (int i = 1; i <= 100; i++) {
            String name = DUMMY_NAMES[(i - 1) % DUMMY_NAMES.length];
            String username = "dummy_aspirant_" + i;
            String email = "dummy_aspirant_" + i + "@prepiq-test.com";

            State state = targetStates.get(random.nextInt(targetStates.size()));
            List<District> districts = stateDistrictsMap.get(state.getId());
            District district = districts.get(random.nextInt(districts.size()));
            String targetExam = EXAMS[random.nextInt(EXAMS.length)];

            User dummyUser = User.builder()
                    .username(username)
                    .email(email)
                    .password(passwordEncoder.encode("password"))
                    .fullName(name)
                    .role(Role.STUDENT)
                    .dailyStreak(random.nextInt(15))
                    .lastActiveDate(LocalDate.now().minusDays(random.nextInt(3)))
                    .state(state)
                    .district(district)
                    .targetExam(targetExam)
                    .onboardingCompleted(true)
                    .build();

            dummyUser = userRepository.save(dummyUser);
            createdUsers.add(dummyUser);

            // Seed exactly 10 quiz results per user to reach exactly 1000 attempts
            int numResults = 10;
            double totalScoreForUser = 0.0;

            for (int rIndex = 0; rIndex < numResults; rIndex++) {
                Quiz quiz = quizzes.get(random.nextInt(quizzes.size()));
                double score = 20.0 + (random.nextDouble() * 120.0); // 20.0 to 140.0
                score = Math.round(score * 10.0) / 10.0; // Round to 1 decimal
                double accuracy = 55.0 + (random.nextDouble() * 40.0); // 55% to 95%
                accuracy = Math.round(accuracy * 10.0) / 10.0;

                Result result = Result.builder()
                        .user(dummyUser)
                        .quiz(quiz)
                        .score(score)
                        .accuracy(accuracy)
                        .correctAnswers((int) (quiz.getDurationMinutes() * (accuracy / 100.0)))
                        .wrongAnswers((int) (quiz.getDurationMinutes() * (1 - accuracy / 100.0)))
                        .timeTakenSeconds(120 + random.nextInt(400))
                        .submissionDate(LocalDateTime.now().minusDays(random.nextInt(30)).minusHours(random.nextInt(24)))
                        .build();

                result = resultRepository.save(result);
                resultsCreatedCount++;
                totalScoreForUser += score;

                // Seed AiCoachFeedback
                String topic = quiz.getCategory().getName();
                AiCoachFeedback feedback = AiCoachFeedback.builder()
                        .result(result)
                        .user(dummyUser)
                        .strengths("Consistent performance, solid understanding of " + topic)
                        .weaknesses("Speed and time management under pressure could be improved")
                        .weakSubjectDetection("Focus more on advanced " + topic + " questions")
                        .improvementSuggestions("Try practicing timed sectionals and revise key formulas")
                        .topicWiseWeakness("Review incorrect questions in " + quiz.getTitle())
                        .studyPlan("Day 1: Concept revision. Day 2: Speed drills. Day 3: Full mock test.")
                        .recommendedQuizzes(topic + " Speed Practice, " + quiz.getTitle() + " Revision")
                        .selectionProbabilityScore(Math.max(10.0, Math.min(99.0, accuracy * 1.15)))
                        .recommendedQuizId(quiz.getId())
                        .build();
                aiCoachFeedbackRepository.save(feedback);
            }

            // Save to ALL_TIME, MONTHLY, WEEKLY, DAILY leaderboards
            for (RankingType type : RankingType.values()) {
                double typeMultiplier;
                switch (type) {
                    case DAILY: typeMultiplier = 0.2; break;
                    case WEEKLY: typeMultiplier = 0.5; break;
                    case MONTHLY: typeMultiplier = 0.8; break;
                    default: typeMultiplier = 1.0; break;
                }
                
                double scaledScore = Math.round(totalScoreForUser * typeMultiplier * 10.0) / 10.0;
                
                Leaderboard entry = Leaderboard.builder()
                        .user(dummyUser)
                        .rankingType(type)
                        .score(scaledScore)
                        .rankPosition(0) // Initially placeholder
                        .build();
                leaderboardRepository.save(entry);
            }
        }

        // 4. Recalculate ranks across all levels
        for (RankingType type : RankingType.values()) {
            leaderboardService.recalculateRanks(type);
        }

        // 5. Verification Check Calculations
        List<SeedingResultDto.UserRankingVerification> verifications = new ArrayList<>();
        boolean allPassed = true;

        // Fetch all ALL_TIME leaderboard entries
        List<Leaderboard> allTimeLeaderboard = leaderboardRepository.findByRankingTypeOrderByScoreDesc(RankingType.ALL_TIME);

        // Pick a subset of 15 users for deep verification verification representation
        int verifyLimit = Math.min(allTimeLeaderboard.size(), 15);
        for (int idx = 0; idx < verifyLimit; idx++) {
            Leaderboard entry = allTimeLeaderboard.get(idx);
            User user = entry.getUser();
            
            int nationalRank = entry.getRankPosition();
            int stateRank = leaderboardService.getUserStateRank(user.getId(), user.getState().getId(), RankingType.ALL_TIME);
            int districtRank = leaderboardService.getUserDistrictRank(user.getId(), user.getDistrict().getId(), RankingType.ALL_TIME);

            // Valid: district rank position <= state rank position <= national rank position
            // Since district competitors <= state competitors <= national competitors, rank positions numbers must hold: districtRank <= stateRank <= nationalRank.
            boolean ranksValid = (districtRank <= stateRank) && (stateRank <= nationalRank);
            if (!ranksValid) {
                allPassed = false;
            }

            verifications.add(SeedingResultDto.UserRankingVerification.builder()
                    .username(user.getUsername())
                    .fullName(user.getFullName())
                    .stateName(user.getState().getName())
                    .districtName(user.getDistrict().getName())
                    .targetExam(user.getTargetExam())
                    .score(entry.getScore())
                    .nationalRank(nationalRank)
                    .stateRank(stateRank)
                    .districtRank(districtRank)
                    .ranksValid(ranksValid)
                    .build());
        }

        // 6. Aggregate counts
        Map<String, Long> userCountByState = createdUsers.stream()
                .collect(Collectors.groupingBy(u -> u.getState().getName(), Collectors.counting()));

        Map<String, Long> userCountByExam = createdUsers.stream()
                .collect(Collectors.groupingBy(User::getTargetExam, Collectors.counting()));

        return SeedingResultDto.builder()
                .usersCreated(createdUsers.size())
                .resultsCreated(resultsCreatedCount)
                .verificationPassed(allPassed)
                .userCountByState(userCountByState)
                .userCountByExam(userCountByExam)
                .sampleVerifications(verifications)
                .build();
    }

    private void seedCurrentAffairsData() {
        State bihar = stateRepository.findByName("Bihar").orElse(null);
        State up = stateRepository.findByName("Uttar Pradesh").orElse(null);
        State jharkhand = stateRepository.findByName("Jharkhand").orElse(null);
        State rajasthan = stateRepository.findByName("Rajasthan").orElse(null);

        // Delete existing seeded dummy current affairs to avoid duplicates
        List<CurrentAffairs> existing = currentAffairsRepository.findAll();
        for (CurrentAffairs ca : existing) {
            if (ca.getTitle().contains("[TEST]")) {
                currentAffairsRepository.delete(ca);
            }
        }

        String[][] caList = {
            {"[TEST] BPSC Calendar 2026 Released", "The Bihar Public Service Commission has officially announced the exam calendar for 2026 competitive examinations.", "true", "Bihar"},
            {"[TEST] UPPCS Interview Guidelines Revised", "The Uttar Pradesh Public Service Commission updated guidelines for the personality evaluation/interview process.", "true", "Uttar Pradesh"},
            {"[TEST] Jharkhand Budget Highlights 2026-27", "The Government of Jharkhand presented a state budget highlighting major allocations for rural infrastructure and schools.", "true", "Jharkhand"},
            {"[TEST] Rajasthan Launches New Solar Energy Policy", "Rajasthan state department has launched its new solar vision policy aiming to generate 30GW solar capacity.", "true", "Rajasthan"},
            {"[TEST] National Education Policy Phase 3 Implementation", "The union cabinet has reviewed the third stage implementation roadmap for national primary educational standards.", "false", ""},
            {"[TEST] Patna Metro Phase 1 Completion Deadline Set", "Patna Metro Rail Corporation has updated its targeted operations timeline for key underground routes.", "true", "Bihar"},
            {"[TEST] Lucknow-Kanpur Expressway Progress Update", "NHAI reports that over 75% of physical grading work is complete on the dynamic high-speed corridor.", "true", "Uttar Pradesh"},
            {"[TEST] Jharkhand Tourism Promotion Policy Announced", "New incentives for eco-tourism development in netarhat and surrounding areas have been cleared by state cabinet.", "true", "Jharkhand"},
            {"[TEST] Jaipur Literature Festival 2026 Concludes", "The world-famous literary event wrapped up its 2026 sessions with record attendee turnout and international panelists.", "true", "Rajasthan"},
            {"[TEST] India Signs Bilateral Green Tech Deal with Germany", "A new collaboration program for technical support in hydrogen fuel generation has been formally executed.", "false", ""},
            {"[TEST] Bihar Government Announces Har Ghar Gangajal Extension", "The public health engineering department has extended supply systems to cover additional drought-prone areas.", "true", "Bihar"},
            {"[TEST] Uttar Pradesh to Host Global Investors Summit", "The state industry department expects key investment MOUs to be finalized during the upcoming multiday summit.", "true", "Uttar Pradesh"},
            {"[TEST] Ranchi Smart City Project Phase 2 Commences", "Sewerage infrastructure and central command center systems are entering installation stages.", "true", "Jharkhand"},
            {"[TEST] Rajasthan Mukhyamantri Chiranjeevi Yojana Expansion", "Coverage limits for cashless healthcare treatment have been officially doubled for target categories.", "true", "Rajasthan"},
            {"[TEST] RBI Keeps Repo Rate Unchanged at 6.5%", "The Reserve Bank of India governor announced the MPC decision to hold lending rates steady during this cycle.", "false", ""},
            {"[TEST] Gaya Airport to Undergo Major Expansion", "The Airports Authority of India has finalized terminal extension plans for Gaya international airport.", "true", "Bihar"},
            {"[TEST] Varanasi Selected for UNESCO Cultural Heritage List Update", "Special conservation grants have been authorized by central ministry following UNESCO's latest review.", "true", "Uttar Pradesh"},
            {"[TEST] Jharkhand Sports Academy Launches Recruitment Drive", "Young athletic talent from rural districts will be scouted under the new residential sports training scheme.", "true", "Jharkhand"},
            {"[TEST] Jodhpur Airport New Terminal Building Inaugurated", "The state-of-the-art terminal is designed to handle triple the existing passenger traffic volume.", "true", "Rajasthan"},
            {"[TEST] ISRO Launches Chandrayaan-4 Simulation Mission", "Indian Space Research Organization launched initial calibration modules from Sriharikota launchpads.", "false", ""}
        };

        for (String[] caInfo : caList) {
            State state = null;
            if (caInfo[2].equals("true")) {
                if (caInfo[3].equals("Bihar")) state = bihar;
                else if (caInfo[3].equals("Uttar Pradesh")) state = up;
                else if (caInfo[3].equals("Jharkhand")) state = jharkhand;
                else if (caInfo[3].equals("Rajasthan")) state = rajasthan;
            }

            CurrentAffairs ca = CurrentAffairs.builder()
                    .title(caInfo[0])
                    .content(caInfo[1])
                    .isStateSpecific(caInfo[2].equals("true"))
                    .state(state)
                    .publishedDate(LocalDateTime.now().minusDays(new Random().nextInt(15)))
                    .build();
            currentAffairsRepository.save(ca);
        }
    }

    @Transactional(readOnly = true)
    public SeedingResultDto getRankingStats() {
        assertTestingEnabled();
        List<User> dummyUsers = userRepository.findAll().stream()
                .filter(u -> u.getUsername().startsWith("dummy_aspirant_"))
                .collect(Collectors.toList());

        Map<String, Long> userCountByState = dummyUsers.stream()
                .collect(Collectors.groupingBy(u -> u.getState().getName(), Collectors.counting()));

        Map<String, Long> userCountByExam = dummyUsers.stream()
                .collect(Collectors.groupingBy(User::getTargetExam, Collectors.counting()));

        List<SeedingResultDto.UserRankingVerification> verifications = new ArrayList<>();
        List<Leaderboard> allTimeLeaderboard = leaderboardRepository.findByRankingTypeOrderByScoreDesc(RankingType.ALL_TIME);

        boolean allPassed = true;
        int count = 0;
        for (Leaderboard entry : allTimeLeaderboard) {
            User user = entry.getUser();
            if (!user.getUsername().startsWith("dummy_aspirant_")) {
                continue;
            }
            if (count >= 15) {
                break;
            }

            int nationalRank = entry.getRankPosition();
            int stateRank = leaderboardService.getUserStateRank(user.getId(), user.getState().getId(), RankingType.ALL_TIME);
            int districtRank = leaderboardService.getUserDistrictRank(user.getId(), user.getDistrict().getId(), RankingType.ALL_TIME);

            boolean ranksValid = (districtRank <= stateRank) && (stateRank <= nationalRank);
            if (!ranksValid) {
                allPassed = false;
            }

            verifications.add(SeedingResultDto.UserRankingVerification.builder()
                    .username(user.getUsername())
                    .fullName(user.getFullName())
                    .stateName(user.getState().getName())
                    .districtName(user.getDistrict().getName())
                    .targetExam(user.getTargetExam())
                    .score(entry.getScore())
                    .nationalRank(nationalRank)
                    .stateRank(stateRank)
                    .districtRank(districtRank)
                    .ranksValid(ranksValid)
                    .build());
            count++;
        }

        return SeedingResultDto.builder()
                .usersCreated(dummyUsers.size())
                .resultsCreated((int) resultRepository.count())
                .verificationPassed(allPassed)
                .userCountByState(userCountByState)
                .userCountByExam(userCountByExam)
                .sampleVerifications(verifications)
                .build();
    }

    public StressTestResultDto runStressTest() {
        assertTestingEnabled();
        // Find dummy users
        List<User> dummyUsers = userRepository.findAll().stream()
                .filter(u -> u.getUsername().startsWith("dummy_aspirant_"))
                .collect(Collectors.toList());
        if (dummyUsers.isEmpty()) {
            throw new IllegalStateException("No seeded dummy users found. Run seedTestData first.");
        }

        List<Quiz> quizzes = quizRepository.findAll();
        if (quizzes.isEmpty()) {
            throw new IllegalStateException("No quizzes found. Run seeder first.");
        }

        // We will execute a workload of 1000 requests using a thread pool of 20 concurrent threads
        int totalRequests = 1000;
        int threadCount = 20;
        ExecutorService executor = Executors.newFixedThreadPool(threadCount);
        List<Future<StressRequestResult>> futures = new ArrayList<>();

        long startTime = System.nanoTime();

        for (int i = 0; i < totalRequests; i++) {
            futures.add(executor.submit(() -> {
                Random random = new Random();
                User randomUser = dummyUsers.get(random.nextInt(dummyUsers.size()));
                
                // Workload mix: 40% Leaderboard reads, 30% Analytics reads, 20% AI Feedback reads, 10% Quiz Submissions
                int mix = random.nextInt(100);
                long reqStart = System.nanoTime();
                String action = "";
                boolean success = false;
                
                try {
                    if (mix < 40) {
                        // Leaderboard reads
                        action = "LEADERBOARD_READ";
                        int filterType = random.nextInt(3);
                        String rankingType = "ALL_TIME";
                        if (filterType == 0) {
                            leaderboardService.getLeaderboard(rankingType, null, null);
                        } else if (filterType == 1 && randomUser.getState() != null) {
                            leaderboardService.getLeaderboard(rankingType, randomUser.getState().getId(), null);
                        } else if (filterType == 2 && randomUser.getDistrict() != null) {
                            leaderboardService.getLeaderboard(rankingType, null, randomUser.getDistrict().getId());
                        } else {
                            leaderboardService.getLeaderboard(rankingType, null, null);
                        }
                        success = true;
                    } else if (mix < 70) {
                        // Analytics reads
                        action = "ANALYTICS_READ";
                        analyticsService.getUserAnalytics(randomUser.getUsername());
                        success = true;
                    } else if (mix < 90) {
                        // AI Feedback reads
                        action = "AI_FEEDBACK_READ";
                        List<Result> userResults = resultRepository.findByUserId(randomUser.getId());
                        if (!userResults.isEmpty()) {
                            Result r = userResults.get(random.nextInt(userResults.size()));
                            aiCoachService.getFeedbackByResultId(r.getId());
                        }
                        success = true;
                    } else {
                        // Quiz submissions / score update (writes & rank recalculations)
                        action = "QUIZ_SUBMIT_WRITE";
                        double score = 10.0 + random.nextDouble() * 90.0;
                        leaderboardService.updateUserLeaderboard(randomUser, score);
                        success = true;
                    }
                } catch (Exception e) {
                    success = false;
                }
                
                long reqDuration = System.nanoTime() - reqStart;
                double durationMs = reqDuration / 1_000_000.0;
                return new StressRequestResult(action, success, durationMs);
            }));
        }

        executor.shutdown();
        try {
            executor.awaitTermination(60, TimeUnit.SECONDS);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }

        long totalTimeNs = System.nanoTime() - startTime;
        double totalTimeSec = totalTimeNs / 1_000_000_000.0;

        // Compile statistics
        int successful = 0;
        int failed = 0;
        
        List<Double> leaderboardLatencies = new ArrayList<>();
        List<Double> analyticsLatencies = new ArrayList<>();
        List<Double> aiFeedbackLatencies = new ArrayList<>();
        List<Double> quizSubmissionLatencies = new ArrayList<>();
        List<Double> allLatencies = new ArrayList<>();

        for (Future<StressRequestResult> f : futures) {
            try {
                StressRequestResult res = f.get();
                if (res.success) {
                    successful++;
                } else {
                    failed++;
                }
                allLatencies.add(res.latencyMs);
                switch (res.action) {
                    case "LEADERBOARD_READ": leaderboardLatencies.add(res.latencyMs); break;
                    case "ANALYTICS_READ": analyticsLatencies.add(res.latencyMs); break;
                    case "AI_FEEDBACK_READ": aiFeedbackLatencies.add(res.latencyMs); break;
                    case "QUIZ_SUBMIT_WRITE": quizSubmissionLatencies.add(res.latencyMs); break;
                }
            } catch (Exception e) {
                failed++;
            }
        }

        Collections.sort(allLatencies);
        double p95 = 0.0;
        double p99 = 0.0;
        if (!allLatencies.isEmpty()) {
            p95 = allLatencies.get((int) (allLatencies.size() * 0.95));
            p99 = allLatencies.get((int) (allLatencies.size() * 0.99));
        }

        double avgLeaderboard = leaderboardLatencies.stream().mapToDouble(d -> d).average().orElse(0.0);
        double avgAnalytics = analyticsLatencies.stream().mapToDouble(d -> d).average().orElse(0.0);
        double avgAiFeedback = aiFeedbackLatencies.stream().mapToDouble(d -> d).average().orElse(0.0);
        double avgQuizSubmission = quizSubmissionLatencies.stream().mapToDouble(d -> d).average().orElse(0.0);

        Map<String, Object> systemDetails = new LinkedHashMap<>();
        systemDetails.put("threadPoolSize", threadCount);
        systemDetails.put("databaseType", "MySQL/H2");
        systemDetails.put("activeUsersSeeded", dummyUsers.size());
        systemDetails.put("activeQuizResults", resultRepository.count());
        systemDetails.put("recommendation", avgQuizSubmission > 100.0 ? 
                "Write performance has latency due to sequential rank recalculation. Recommending batching rank calculation." : 
                "System is highly responsive and ready for public beta launch.");

        return StressTestResultDto.builder()
                .totalRequests(totalRequests)
                .successfulRequests(successful)
                .failedRequests(failed)
                .successRate(Math.round((successful * 100.0 / totalRequests) * 100.0) / 100.0)
                .totalTimeSeconds(Math.round(totalTimeSec * 100.0) / 100.0)
                .throughputRps(Math.round((totalRequests / totalTimeSec) * 100.0) / 100.0)
                .avgLeaderboardLatencyMs(Math.round(avgLeaderboard * 10.0) / 10.0)
                .avgAnalyticsLatencyMs(Math.round(avgAnalytics * 10.0) / 10.0)
                .avgAiFeedbackLatencyMs(Math.round(avgAiFeedback * 10.0) / 10.0)
                .avgQuizSubmissionLatencyMs(Math.round(avgQuizSubmission * 10.0) / 10.0)
                .p95LatencyMs(Math.round(p95 * 10.0) / 10.0)
                .p99LatencyMs(Math.round(p99 * 10.0) / 10.0)
                .systemDetails(systemDetails)
                .build();
    }

    private static class StressRequestResult {
        String action;
        boolean success;
        double latencyMs;
        
        StressRequestResult(String action, boolean success, double latencyMs) {
            this.action = action;
            this.success = success;
            this.latencyMs = latencyMs;
        }
    }
}
