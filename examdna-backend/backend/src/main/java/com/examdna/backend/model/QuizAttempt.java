package com.examdna.backend.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "quiz_attempts")
@Data
public class QuizAttempt {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne
    @JoinColumn(name = "user_id")
    private User user;

    private Integer totalQuestions;
    private Integer correctAnswers;
    private Integer score;
    private String subject; // "Physics", "Chemistry", "Maths", or "Diagnostic"

    private Integer physicsScore;
    private Integer chemistryScore;
    private Integer mathsScore;

    private LocalDateTime attemptedAt;

    @PrePersist
    public void prePersist() {
        attemptedAt = LocalDateTime.now();
    }
}