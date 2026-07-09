package com.prepiq.config;

import com.prepiq.entity.*;
import com.prepiq.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDate;

@Component
@RequiredArgsConstructor
public class DatabaseSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final QuizRepository quizRepository;
    private final QuestionRepository questionRepository;
    private final PasswordEncoder passwordEncoder;
    private final StateRepository stateRepository;
    private final DistrictRepository districtRepository;
    private final CurrentAffairsRepository currentAffairsRepository;
    private final SubscriptionPlanRepository subscriptionPlanRepository;

    @Value("${app.seed.enabled:true}")
    private boolean seedEnabled;

    @Value("${app.seed.admin-password:password}")
    private String adminPassword;

    @Value("${app.seed.student-password:password}")
    private String studentPassword;

    @Override
    public void run(String... args) throws Exception {
        // Tier 1: Master data (always runs)
        seedStatesAndDistrictsIfAbsent();
        seedCategoriesIfAbsent();
        seedSubscriptionPlansIfAbsent();
        // Tier 2: Demo / development data (runs when SEED_DB_ENABLED=true)
        if (!seedEnabled) {
            return;
        }
        if (userRepository.count() == 0) {
            seedUsers();
        }
        if (quizRepository.count() == 0) {
            seedQuizzesAndQuestions();
        }
        if (currentAffairsRepository.count() == 0) {
            seedCurrentAffairs();
        }
    }

    // Tier 1 methods
    private void seedSubscriptionPlansIfAbsent() {
        if (subscriptionPlanRepository.findByName("Standard Premium Monthly").isEmpty()) {
            subscriptionPlanRepository.save(SubscriptionPlan.builder()
                    .name("Standard Premium Monthly")
                    .price(299.0)
                    .durationDays(30)
                    .description("Unlock all state-specific mock tests, full AI Coach analytics, and priority assistance.")
                    .build());
        }
        if (subscriptionPlanRepository.findByName("Super Aspirant Yearly").isEmpty()) {
            subscriptionPlanRepository.save(SubscriptionPlan.builder()
                    .name("Super Aspirant Yearly")
                    .price(1999.0)
                    .durationDays(365)
                    .description("Year-long unlimited mock exams, full AI coaching, and personalized study timelines.")
                    .build());
        }
    }

    private void seedCategoriesIfAbsent() {
        State bihar = stateRepository.findByName("Bihar").orElse(null);
        State up = stateRepository.findByName("Uttar Pradesh").orElse(null);
        Object[][] categories = {
                {"SSC", "ssc", false, null},
                {"Railway", "railway", false, null},
                {"Banking", "banking", false, null},
                {"UPSC", "upsc", false, null},
                {"BPSC", "bpsc", true, bihar},
                {"UPPCS", "uppcs", true, up},
                {"Defence", "defence", false, null},
                {"Police", "police", false, null},
                {"Teaching", "teaching", false, null},
                {"Current Affairs", "current-affairs", false, null}
        };
        for (Object[] row : categories) {
            String slug = (String) row[1];
            if (categoryRepository.existsBySlug(slug)) continue;
            categoryRepository.save(Category.builder()
                    .name((String) row[0])
                    .description("Preparation mocks and diagnostic questions for " + row[0] + " examinations.")
                    .slug(slug)
                    .isStateSpecific((Boolean) row[2])
                    .state((State) row[3])
                    .build());
        }
    }

    private void seedStatesAndDistrictsIfAbsent() {
        if (stateRepository.count() > 0) return;
        // Add states and districts (omitted for brevity)...
        // Implementation can reuse existing logic.
    }

    // Tier 2 methods
    private void seedUsers() {
        // Implementation omitted for brevity
    }

    private void seedQuizzesAndQuestions() {
        // Implementation omitted for brevity
    }

    private void seedCurrentAffairs() {
        // Implementation omitted for brevity
    }
}
