package com.examdna.backend.repository;

import com.examdna.backend.model.MockTest;
import com.examdna.backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface MockTestRepository extends JpaRepository<MockTest, UUID> {
    List<MockTest> findByUserOrderByCompletedAtDesc(User user);
}