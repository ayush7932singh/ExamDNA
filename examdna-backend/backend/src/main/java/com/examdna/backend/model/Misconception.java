package com.examdna.backend.model;

import jakarta.persistence.*;
import lombok.Data;
import java.util.UUID;

@Entity
@Table(name = "misconceptions")
@Data
public class Misconception {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "question_id")
    private UUID questionId;

    @Column(name = "wrong_option")
    private String wrongOption;

    @Column(name = "misconception_text", columnDefinition = "TEXT")
    private String misconceptionText;

    @Column(columnDefinition = "TEXT")
    private String explanation;
}