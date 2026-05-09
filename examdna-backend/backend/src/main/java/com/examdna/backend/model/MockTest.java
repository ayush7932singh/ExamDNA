package com.examdna.backend.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "mock_tests")
@Data
public class MockTest {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne
    @JoinColumn(name = "user_id")
    private User user;

    private String examType; // JEE or NEET
    private Integer totalQuestions;
    private Integer attempted;
    private Integer correct;
    private Integer score;
    private Integer timeTakenSeconds;
    private LocalDateTime completedAt;

    @PrePersist
    public void prePersist() {
        completedAt = LocalDateTime.now();
    }
}