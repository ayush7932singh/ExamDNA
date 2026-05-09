package com.examdna.backend.repository;

import com.examdna.backend.model.Misconception;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface MisconceptionRepository extends JpaRepository<Misconception, UUID> {
    Optional<Misconception> findByQuestionIdAndWrongOption(UUID questionId, String wrongOption);
}
