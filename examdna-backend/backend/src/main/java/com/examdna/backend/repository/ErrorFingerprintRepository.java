package com.examdna.backend.repository;

import com.examdna.backend.model.ErrorFingerprint;
import com.examdna.backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ErrorFingerprintRepository extends JpaRepository<ErrorFingerprint, Long> {

    List<ErrorFingerprint> findByUserOrderByWrongCountDesc(User user);

    Optional<ErrorFingerprint> findByUserAndSubjectAndTopic(User user, String subject, String topic);
}
