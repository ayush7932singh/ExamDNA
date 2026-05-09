package com.examdna.backend.repository;

import com.examdna.backend.model.Question;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.UUID;

public interface QuestionRepository extends JpaRepository<Question, UUID> {

    List<Question> findBySubject(String subject);

    @Query(value = "SELECT * FROM questions ORDER BY RANDOM() LIMIT :count", nativeQuery = true)
    List<Question> findRandomQuestions(int count);

    @Query(value = "SELECT * FROM questions WHERE subject = :subject ORDER BY RANDOM() LIMIT :count", nativeQuery = true)
    List<Question> findRandomBySubject(String subject, int count);

    List<Question> findByTopicContainingIgnoreCase(String topic);
}