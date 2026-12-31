package com.example.secureauth.service;

import lombok.RequiredArgsConstructor;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class EmailServiceImpl implements EmailService {

    private final JavaMailSender mailSender;

    @Override
    public void sendVerificationOtp(String email, String otp) {

        SimpleMailMessage message = new SimpleMailMessage();

        message.setTo(email);
        message.setSubject("SecureAuth - Email Verification");
        message.setText(
                "Your SecureAuth verification OTP is: " + otp
                        + "\n\nThis OTP expires in 10 minutes."
        );

        mailSender.send(message);
    }

    @Override
    public void sendPasswordResetOtp(String email, String otp) {

        SimpleMailMessage message = new SimpleMailMessage();

        message.setTo(email);
        message.setSubject("Password Reset OTP");

        message.setText(
                "Your password reset OTP is: " + otp +
                        "\n\nThis OTP will expire in 10 minutes."
        );

        mailSender.send(message);
    }
}