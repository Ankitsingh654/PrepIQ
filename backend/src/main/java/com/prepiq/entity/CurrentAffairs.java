package com.prepiq.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "current_affairs")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CurrentAffairs {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 255)
    private String title;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String content;

    @Column(name = "is_state_specific", nullable = false)
    @Builder.Default
    private boolean isStateSpecific = false;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "state_id")
    private State state;

    @Column(name = "published_date")
    private LocalDateTime publishedDate;

    @PrePersist
    protected void onCreate() {
        if (publishedDate == null) {
            publishedDate = LocalDateTime.now();
        }
    }
}
