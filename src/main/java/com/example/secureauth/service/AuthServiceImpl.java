package com.example.secureauth.service;

import com.example.secureauth.dto.*;
import com.example.secureauth.entity.EmailVerification;
import com.example.secureauth.entity.PasswordResetToken;
import com.example.secureauth.entity.Role;
import com.example.secureauth.entity.User;
import com.example.secureauth.exception.*;
import com.example.secureauth.repository.EmailVerificationRepository;
import com.example.secureauth.repository.PasswordResetTokenRepository;
import com.example.secureauth.repository.UserRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmailVerificationRepository emailVerificationRepository;
    private final EmailService emailService;

    private final JwtService jwtService;
    private final PasswordResetTokenRepository passwordResetTokenRepository;

//    public AuthServiceImpl(
//            UserRepository userRepository,
//            PasswordEncoder passwordEncoder) {
//
//        this.userRepository = userRepository;
//        this.passwordEncoder = passwordEncoder;
//    }

    @Override
    @Transactional
    public void register(RegisterRequest request) {

        if (userRepository.existsByEmail(request.getEmail())) {
            throw new UserAlreadyExistsException("Email already registered");
        }

        User user = new User();

        user.setName(request.getName());
        user.setEmail(request.getEmail());

        String hashedPassword =
                passwordEncoder.encode(request.getPassword());

        user.setPassword(hashedPassword);

        user.setRole(Role.USER);
        user.setEmailVerified(false);

        userRepository.save(user);

        generateAndSendOtp(user);
    }

    @Override
    @Transactional
    public AuthResponse verifyEmail(VerifyEmailRequest request) {

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        EmailVerification verification =
                emailVerificationRepository.findByUserId(user.getId())
                        .orElseThrow(() ->
                                new RuntimeException("Verification OTP not found"));

        if (verification.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new OtpExpiredException("OTP has expired");
        }

        if (!verification.getOtp().equals(request.getOtp())) {
            throw new InvalidOtpException("Invalid OTP");
        }

        user.setEmailVerified(true);
        userRepository.save(user);

        emailVerificationRepository.deleteByUserId(user.getId());

        String token = jwtService.generateToken(
                user.getEmail(),
                user.getRole().name()
        );

        return new AuthResponse(
                "Login successful",
                false,
                token
        );
    }

    @Override
    @Transactional
    public void resendOtp(ResendOtpRequest request) {

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        if (user.isEmailVerified()) {
            throw new RuntimeException("Email is already verified");
        }

        generateAndSendOtp(user);
    }

    private void generateAndSendOtp(User user) {

        emailVerificationRepository.deleteByUserId(user.getId());

        SecureRandom secureRandom = new SecureRandom();

        String otp = String.format(
                "%06d",
                secureRandom.nextInt(1_000_000)
        );

        EmailVerification verification =
                emailVerificationRepository
                        .findByUserId(user.getId())
                        .orElseGet(EmailVerification::new);

        verification.setUser(user);
        verification.setOtp(otp);
        verification.setExpiresAt(
                LocalDateTime.now().plusMinutes(10)
        );

        emailVerificationRepository.save(verification);
        emailVerificationRepository.save(verification);

        emailService.sendVerificationOtp(
                user.getEmail(),
                otp
        );
    }

    @Override
    @Transactional
    public AuthResponse login(LoginRequest request) {

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() ->
                        new InvalidCredentialsException(
                                "Invalid email or password"
                        ));

        if (!passwordEncoder.matches(
                request.getPassword(),
                user.getPassword())) {

            throw new InvalidCredentialsException(
                    "Invalid email or password"
            );
        }

        if (!user.isEmailVerified()) {

            generateAndSendOtp(user);

            return new AuthResponse(
                    "OTP sent",
                    true,
                    null
            );
        }

        String token = jwtService.generateToken(
                user.getEmail(),
                user.getRole().name()
        );

        return new AuthResponse(
                "Login successful",
                false,
                token
        );

    }

    @Override
    @Transactional
    public void forgotPassword(ForgotPasswordRequest request) {

        User user = userRepository
                .findByEmail(request.getEmail())
                .orElseThrow(() ->
                        new UserNotFoundException("Email not registered")
                );

        generateAndSendPasswordResetOtp(user);
    }

    private void generateAndSendPasswordResetOtp(User user) {

        SecureRandom secureRandom = new SecureRandom();

        String otp = String.format(
                "%06d",
                secureRandom.nextInt(1_000_000)
        );

        PasswordResetToken resetToken =
                passwordResetTokenRepository
                        .findByUserId(user.getId())
                        .orElseGet(PasswordResetToken::new);

        resetToken.setUser(user);
        resetToken.setOtp(otp);
        resetToken.setExpiresAt(
                LocalDateTime.now().plusMinutes(10)
        );

        passwordResetTokenRepository.save(resetToken);

        emailService.sendPasswordResetOtp(
                user.getEmail(),
                otp
        );
    }

    @Override
    @Transactional
    public AuthResponse resetPassword(ResetPasswordRequest request) {

        User user = userRepository
                .findByEmail(request.getEmail())
                .orElseThrow(() ->
                        new UserNotFoundException("Email not registered")
                );

        PasswordResetToken resetToken =
                passwordResetTokenRepository
                        .findByUserId(user.getId())
                        .orElseThrow(() ->
                                new InvalidOtpException("Invalid OTP")
                        );

        if (resetToken.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new OtpExpiredException("OTP has expired");
        }

        if (!resetToken.getOtp().equals(request.getOtp())) {
            throw new InvalidOtpException("Invalid OTP");
        }

        user.setPassword(
                passwordEncoder.encode(request.getNewPassword())
        );

        userRepository.save(user);

        passwordResetTokenRepository.deleteByUserId(user.getId());

        return new AuthResponse(
                "Password reset successful",
                false,
                null
        );
    }

    @Override
    @Transactional
    public void changePassword(ChangePasswordRequest request) {

        Authentication authentication =
                SecurityContextHolder
                        .getContext()
                        .getAuthentication();

        String email = authentication.getName();

        User user = userRepository
                .findByEmail(email)
                .orElseThrow(() ->
                        new UserNotFoundException("User not found")
                );

        if (!passwordEncoder.matches(
                request.getOldPassword(),
                user.getPassword())) {

            throw new InvalidPasswordException(
                    "Old password is incorrect"
            );
        }

        user.setPassword(
                passwordEncoder.encode(request.getNewPassword())
        );

        userRepository.save(user);
    }
}