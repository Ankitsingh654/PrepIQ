package com.prepiq.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "ai_coach_feedback")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AiCoachFeedback {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "result_id", nullable = false, unique = true)
    private Result result;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "weak_subject_detection", columnDefinition = "TEXT")
    private String weakSubjectDetection;

    @Column(name = "topic_wise_weakness", columnDefinition = "TEXT")
    private String topicWiseWeakness;

    @Column(name = "improvement_suggestions", columnDefinition = "TEXT")
    private String improvementSuggestions;

    @Column(name = "strengths", columnDefinition = "TEXT")
    private String strengths;

    @Column(name = "weaknesses", columnDefinition = "TEXT")
    private String weaknesses;

    @Column(name = "recommended_quizzes", columnDefinition = "TEXT")
    private String recommendedQuizzes;

    @Column(name = "study_plan", columnDefinition = "TEXT")
    private String studyPlan;

    @Column(name = "selection_probability_score", nullable = false)
    private Double selectionProbabilityScore;

    @Column(name = "recommended_quiz_id")
    private Long recommendedQuizId;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
