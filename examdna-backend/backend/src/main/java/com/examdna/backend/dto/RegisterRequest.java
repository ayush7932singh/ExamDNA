package com.examdna.backend.dto;

import lombok.Data;

@Data
public class RegisterRequest {
    private String name;
    private String email;
    private String password;
    private String targetExam;
    private Integer targetYear;
    private String phone;
    private String currentClass;
    private String avatar;
}