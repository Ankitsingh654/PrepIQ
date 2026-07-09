package com.prepiq.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "districts", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"name", "state_id"})
})
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class District {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String name;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "state_id", nullable = false)
    private State state;
}
