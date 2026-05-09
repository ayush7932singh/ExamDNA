package com.examdna.backend.model;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "topic_dependencies")
@Data
public class TopicDependency {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String subject;

    @Column(nullable = false)
    private String topic;

    @Column(nullable = false)
    private String dependsOn; // The parent topic
}
