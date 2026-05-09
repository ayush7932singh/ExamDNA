package com.examdna.backend.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDate;

@Entity
@Table(name = "spaced_repetitions")
@Data
public class SpacedRepetition {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false)
    private String subject;

    @Column(nullable = false)
    private String topic;

    // Interval in days: 3, 7, or 14
    @Column(nullable = false)
    private Integer intervalDays = 3;

    @Column(name = "next_review_date", nullable = false)
    private LocalDate nextReviewDate;

    // 0-5 ease factor (higher = easier, needs less review)
    @Column(name = "ease_factor")
    private Float easeFactor = 2.5f;

    @Column(name = "repetition_count")
    private Integer repetitionCount = 0;
}
