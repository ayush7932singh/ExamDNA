package com.examdna.backend.repository;

import com.examdna.backend.model.SpacedRepetition;
import com.examdna.backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface SpacedRepetitionRepository extends JpaRepository<SpacedRepetition, Long> {

    List<SpacedRepetition> findByUserAndNextReviewDateLessThanEqual(User user, LocalDate today);

    Optional<SpacedRepetition> findByUserAndSubjectAndTopic(User user, String subject, String topic);

    List<SpacedRepetition> findByUser(User user);
}
