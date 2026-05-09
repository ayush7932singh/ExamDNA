package com.examdna.backend.repository;

import com.examdna.backend.model.Parent;
import com.examdna.backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface ParentRepository extends JpaRepository<Parent, Long> {
    Optional<Parent> findByEmail(String email);
    Optional<Parent> findByStudent(User student);
}