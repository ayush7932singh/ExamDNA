package com.examdna.backend.repository;

import com.examdna.backend.model.QuizAttempt;
import com.examdna.backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface QuizAttemptRepository extends JpaRepository<QuizAttempt, UUID> {
    List<QuizAttempt> findByUserOrderByAttemptedAtDesc(User user);
    long countByUser(User user);
}