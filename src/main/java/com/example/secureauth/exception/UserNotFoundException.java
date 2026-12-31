package com.example.secureauth.exception;

public class UserNotFoundException extends RuntimeException {
    public UserNotFoundException(String emailNotRegistered) {
    }
}
