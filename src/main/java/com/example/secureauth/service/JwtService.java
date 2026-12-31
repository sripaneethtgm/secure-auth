package com.example.secureauth.service;

public interface JwtService {

    String generateToken(String email, String role);

    String extractEmail(String token);

    String extractRole(String token);

    boolean isTokenValid(String token);
}