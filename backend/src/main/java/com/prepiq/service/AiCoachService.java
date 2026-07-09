package com.prepiq.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.prepiq.entity.AiCoachFeedback;
import com.prepiq.entity.Quiz;
import com.prepiq.entity.Result;
import com.prepiq.entity.User;
import com.prepiq.repository.AiCoachFeedbackRepository;
import com.prepiq.repository.QuizRepository;
import com.prepiq.repository.ResultRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Slf4j
public class AiCoachService {

    private final AiCoachFeedbackRepository aiCoachFeedbackRepository;
    private final QuizRepository quizRepository;
    private final GeminiService geminiService;
    private final com.prepiq.repository.QuestionRepository questionRepository;
    private final ResultRepository resultRepository;
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Transactional
    public AiCoachFeedback generateFeedback(Result result) {
        Quiz quiz = result.getQuiz();
        int totalQuestions = questionRepository.findByQuizId(quiz.getId()).size();
        User user = result.getUser();
        String targetExam = user.getTargetExam() != null ? user.getTargetExam() : "General Indian Competitive Exams";
        String targetExamLower = targetExam.toLowerCase();

        String prompt = String.format(
            "You are the PrepIQ AI Coach, an expert tutor for Indian competitive exams (SSC, Banking, UPSC, Railway).\n" +
            "Analyze this student's mock quiz attempt and provide customized feedback:\n" +
            "- Student's Primary Target Exam: %s\n" +
            "- Exam Category: %s\n" +
            "- Quiz Title: %s\n" +
            "- Total Questions: %d\n" +
            "- Correct Answers: %d\n" +
            "- Wrong Answers: %d\n" +
            "- User Score: %.2f\n" +
            "- Accuracy: %.2f%%\n" +
            "- Time Taken: %d seconds\n\n" +
            "Provide your output strictly in JSON format with these exact keys:\n" +
            "{\n" +
            "  \"strengths\": \"A concise bulleted or comma-separated list of the student's strengths observed in this quiz (e.g. strong subjects/speed/accuracy in specific areas).\",\n" +
            "  \"weaknesses\": \"A concise bulleted or comma-separated list of the student's weaknesses/gaps observed in this quiz (e.g. weak subjects/topics/time management).\",\n" +
            "  \"weakSubjectDetection\": \"Explain what subjects/categories the student showed weak grasp in based on their score and accuracy.\",\n" +
            "  \"topicWiseWeakness\": \"Point-by-point sub-topic analysis of mistakes. Include advice on speed/time management.\",\n" +
            "  \"improvementSuggestions\": \"Actionable steps to clear concepts in weak areas.\",\n" +
            "  \"studyPlan\": \"A brief 3-day targeted study plan mapping out topics and prep steps.\",\n" +
            "  \"recommendedQuizzes\": \"A list of 2-3 specific topics or next quiz types recommended for revision.\",\n" +
            "  \"selectionProbabilityScore\": <a double value between 0.0 and 100.0 indicating selection likelihood based on accuracy. Standard passing cutoff score is 70%%.>\n" +
            "}\n",
            targetExam,
            quiz.getCategory().getName(),
            quiz.getTitle(),
            totalQuestions,
            result.getCorrectAnswers(),
            result.getWrongAnswers(),
            result.getScore(),
            result.getAccuracy(),
            result.getTimeTakenSeconds()
        );

        String weakSubjectDetection = "Need more practice in " + quiz.getCategory().getName() + " section.";
        String topicWiseWeakness = "Review core principles, formulas and manage speed during attempts.";
        String improvementSuggestions = "Analyze incorrect questions, understand theoretical roots, and solve topic quizzes.";
        String studyPlan = "Day 1: Revise weak concepts. Day 2: Attempt targeted sectional topic questions. Day 3: Solve a full practice mock test.";
        String strengths = "Strong fundamentals and accuracy on familiar topics.";
        String weaknesses = "Time management and concept clarity under time-constrained exam scenarios.";
        String recommendedQuizzesList = "Quantitative Aptitude Revision, General Awareness Booster, " + quiz.getCategory().getName() + " Practice Mock";

        if (targetExamLower.contains("ssc")) {
            strengths = "Good speed and logical reasoning skills matching SSC syllabus expectations.";
            weaknesses = "Need to quicken calculation speed in Quantitative Aptitude and improve static GK memory.";
            weakSubjectDetection = "Identified gaps in SSC-specific General Awareness, Quantitative Aptitude (Algebra/Geometry) or English Grammar rules.";
            improvementSuggestions = "Work on speed tricks for SSC Quant, review SSC previous year questions (PYQs) and build a robust static GK diary.";
            studyPlan = "Day 1: Revise SSC Quant formulas & key English rules. Day 2: Solve 20-30 SSC reasoning PYQs. Day 3: Attempt a full-length SSC mock test.";
            recommendedQuizzesList = "SSC Quantitative Aptitude, SSC General English, SSC General Awareness PYQ Mock";
        } else if (targetExamLower.contains("railway")) {
            strengths = "Excellent performance in General Science and core arithmetic concepts.";
            weaknesses = "Static General Knowledge and technical subjects require regular flashcards/revisions.";
            weakSubjectDetection = "Conceptual doubts observed in Railway NTPC/Group D General Science (Physics/Chemistry) and general awareness sections.";
            improvementSuggestions = "Focus on NCERT-based science concepts, solve railway speed mock tests, and memorize railway GK history questions.";
            studyPlan = "Day 1: Read NCERT General Science highlights. Day 2: Practice 30 Railway arithmetic questions under timed limit. Day 3: Attempt a complete Railway NTPC mock exam.";
            recommendedQuizzesList = "Railway General Science, Railway Arithmetic Core, Railway NTPC GK Practice";
        } else if (targetExamLower.contains("banking")) {
            strengths = "Decent reasoning logic and english reading comprehension pace.";
            weaknesses = "Banking DI (Data Interpretation) calculation speed and high-level logical reasoning puzzles need strict timers.";
            weakSubjectDetection = "Time management issues in complex Banking Seating Arrangement puzzles, Data Interpretation charts, and English grammar cloze tests.";
            improvementSuggestions = "Practice 5 seating arrangements and 5 DI sets daily, learn rapid calculation shortcuts (squares/cubes), and attempt sectional banking mocks.";
            studyPlan = "Day 1: Solve 5 high-level banking puzzles & 5 DI sets. Day 2: Review speed-math shortcuts (approximations). Day 3: Take a full Banking PO/Clerk mock test.";
            recommendedQuizzesList = "Banking Data Interpretation, Banking Logical Reasoning Puzzles, Banking English Cloze Test";
        } else if (targetExamLower.contains("ctet") || targetExamLower.contains("teacher") || targetExamLower.contains("teaching")) {
            strengths = "Sound grasp of child psychology and pedagogy theories.";
            weaknesses = "Struggles with subject pedagogy and language-specific comprehension details.";
            weakSubjectDetection = "Pedagogy concept application and child development principles need structured revision.";
            improvementSuggestions = "Revise Child Development & Pedagogy (CDP) frameworks, solve teaching exam pedagogy questions, and practice language papers.";
            studyPlan = "Day 1: Revise Child Development & Pedagogy (CDP) notes. Day 2: Work on subject-specific pedagogy quizzes. Day 3: Solve a full-length CTET/Teacher practice paper.";
            recommendedQuizzesList = "Child Development & Pedagogy, Child Pedagogy Review, CTET Language Comprehension";
        } else if (targetExamLower.contains("bpsc") || targetExamLower.contains("uppsc") || targetExamLower.contains("uppcs")) {
            strengths = "Decent knowledge of general studies and state geography/history.";
            weaknesses = "Struggles with detailed administrative policies, historical dates, and state-specific current affairs.";
            weakSubjectDetection = "Conceptual gaps identified in State History, Administrative Systems, and regional economy updates.";
            improvementSuggestions = "Study state-specific GK books (e.g. Bihar/UP Special), memorize static polity articles, and read monthly regional summaries.";
            studyPlan = "Day 1: Read State History and Geography special notes. Day 2: Attempt General Studies sectional tests. Day 3: Complete a full-length State Civil Services mock exam.";
            recommendedQuizzesList = "State History Special, Indian Polity & Administration, Civil Services GS Mock";
        }

        double selectionProbabilityScore = Math.max(10.0, Math.min(95.0, result.getAccuracy() * 1.1));
        Long recommendedQuizId = null;

        if (geminiService.isConfigured()) {
            try {
                String responseJson = geminiService.callGeminiWithRetry(prompt, true);
                JsonNode root = objectMapper.readTree(responseJson);
                if (root.has("weakSubjectDetection")) {
                    weakSubjectDetection = root.path("weakSubjectDetection").asText();
                }
                if (root.has("topicWiseWeakness")) {
                    topicWiseWeakness = root.path("topicWiseWeakness").asText();
                }
                if (root.has("improvementSuggestions")) {
                    improvementSuggestions = root.path("improvementSuggestions").asText();
                }
                if (root.has("studyPlan")) {
                    studyPlan = root.path("studyPlan").asText();
                }
                if (root.has("strengths")) {
                    strengths = root.path("strengths").asText();
                }
                if (root.has("weaknesses")) {
                    weaknesses = root.path("weaknesses").asText();
                }
                if (root.has("recommendedQuizzes")) {
                    recommendedQuizzesList = root.path("recommendedQuizzes").asText();
                }
                if (root.has("selectionProbabilityScore")) {
                    selectionProbabilityScore = root.path("selectionProbabilityScore").asDouble();
                }
            } catch (Exception e) {
                log.error("Failed to generate AI Coach feedback, using fallback suggestions", e);
            }
        } else {
            log.warn("Gemini is not configured. Using personalized fallback suggestions for AI Coach feedback.");
        }

        try {
            List<Quiz> similarQuizzes = quizRepository.findByCategoryId(quiz.getCategory().getId());
            Optional<Quiz> rec = similarQuizzes.stream()
                    .filter(q -> !q.getId().equals(quiz.getId()))
                    .findFirst();
            if (rec.isPresent()) {
                recommendedQuizId = rec.get().getId();
            } else {
                recommendedQuizId = quiz.getId();
            }
        } catch (Exception e) {
            log.error("Failed to compute recommended quiz", e);
        }

        AiCoachFeedback feedback = AiCoachFeedback.builder()
                .result(result)
                .user(result.getUser())
                .weakSubjectDetection(weakSubjectDetection)
                .topicWiseWeakness(topicWiseWeakness)
                .improvementSuggestions(improvementSuggestions)
                .studyPlan(studyPlan)
                .strengths(strengths)
                .weaknesses(weaknesses)
                .recommendedQuizzes(recommendedQuizzesList)
                .selectionProbabilityScore(selectionProbabilityScore)
                .recommendedQuizId(recommendedQuizId)
                .build();

        return aiCoachFeedbackRepository.save(feedback);
    }

    /**
     * Cold-fetch path: loads the Result with its user and quiz associations eagerly
     * within a single transaction, then generates (and persists) AI Coach feedback.
     * This avoids the LazyInitializationException that occurs when a detached Result
     * entity (fetched in a closed session) is passed directly into generateFeedback().
     */
    @Transactional
    public Optional<AiCoachFeedback> generateFeedbackByResultId(Long resultId) {
        // Use JOIN FETCH to load user and quiz in one query — no extra round-trips,
        // no EAGER annotation changes on the entity.
        Optional<Result> resultOpt = resultRepository.findByIdWithUserAndQuiz(resultId);
        if (resultOpt.isEmpty()) {
            return Optional.empty();
        }
        try {
            return Optional.of(generateFeedback(resultOpt.get()));
        } catch (Exception e) {
            log.error("Failed to generate AI Coach feedback for resultId={}", resultId, e);
            return Optional.empty();
        }
    }

    @Transactional(readOnly = true)
    public Optional<AiCoachFeedback> getFeedbackByResultId(Long resultId) {
        return aiCoachFeedbackRepository.findByResultId(resultId);
    }
}
