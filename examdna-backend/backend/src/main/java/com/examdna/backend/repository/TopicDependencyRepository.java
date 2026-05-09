package com.examdna.backend.repository;

import com.examdna.backend.model.TopicDependency;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TopicDependencyRepository extends JpaRepository<TopicDependency, Long> {
    List<TopicDependency> findBySubject(String subject);
}
