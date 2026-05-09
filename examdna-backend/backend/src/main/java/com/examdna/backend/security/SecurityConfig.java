/**
 * @license
 * Copyright (c) 2024 ExamDNA. All rights reserved.
 * This code is the property of ExamDNA. Unauthorized copying,
 * distribution, or modification is strictly prohibited.
 */
package com.examdna.backend.security;

import com.examdna.backend.repository.UserRepository;
import com.examdna.backend.repository.ParentRepository;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    private final JwtFilter jwtFilter;
    private final UserRepository userRepository;
    private final ParentRepository parentRepository;

    public SecurityConfig(JwtFilter jwtFilter, UserRepository userRepository, ParentRepository parentRepository) {
        this.jwtFilter = jwtFilter;
        this.userRepository = userRepository;
        this.parentRepository = parentRepository;
    }

    @Bean
    public UserDetailsService userDetailsService() {
        return username -> {
            // Check in users table
            var userOpt = userRepository.findByEmail(username);
            if (userOpt.isPresent()) {
                var user = userOpt.get();
                return new org.springframework.security.core.userdetails.User(
                    user.getEmail(), user.getPassword(), Collections.emptyList());
            }
            
            // Check in parents table
            var parentOpt = parentRepository.findByEmail(username);
            if (parentOpt.isPresent()) {
                var parent = parentOpt.get();
                return new org.springframework.security.core.userdetails.User(
                    parent.getEmail(), parent.getPassword(), Collections.emptyList());
            }
            
            throw new UsernameNotFoundException("User or Parent not found: " + username);
        };
    }

   @Bean
public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
    http
        .cors(cors -> cors.configurationSource(corsConfigurationSource()))
        .csrf(csrf -> csrf.disable())
        .sessionManagement(session -> 
            session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
        .authorizeHttpRequests(auth -> auth
            .requestMatchers("/api/auth/**").permitAll()
            .requestMatchers("/api/quiz/submit").authenticated()
            .requestMatchers("/api/quiz/**").permitAll()
            .requestMatchers("/api/why/**").permitAll()
            .requestMatchers("/api/leaderboard/**").permitAll() 
           .requestMatchers("/api/parent/register").permitAll()
            .requestMatchers("/api/parent/login").permitAll()
            .requestMatchers("/api/mocktest/**").permitAll()
            .requestMatchers("/api/analytics/**").authenticated()
            .anyRequest().authenticated()
        )
        .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);
        
    return http.build();
}

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        String frontendUrl = System.getenv("FRONTEND_URL");
        List<String> allowedOrigins = new ArrayList<>(List.of("http://localhost:5173", "http://localhost:5174"));
        if (frontendUrl != null && !frontendUrl.isEmpty()) {
            allowedOrigins.add(frontendUrl);
        }
        configuration.setAllowedOrigins(allowedOrigins);
        configuration.setAllowedMethods(Arrays.asList("GET","POST","PUT","DELETE","OPTIONS"));
        configuration.setAllowedHeaders(List.of("*"));
        configuration.setAllowCredentials(true);
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}