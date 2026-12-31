package com.example.secureauth.service;

import com.example.secureauth.dto.*;

public interface AuthService {

    void register(RegisterRequest request);

    AuthResponse verifyEmail(VerifyEmailRequest request);

    void resendOtp(ResendOtpRequest request);

    AuthResponse login(LoginRequest request);

    void forgotPassword(ForgotPasswordRequest request);

    AuthResponse resetPassword(ResetPasswordRequest request);

    void changePassword(ChangePasswordRequest request);
}