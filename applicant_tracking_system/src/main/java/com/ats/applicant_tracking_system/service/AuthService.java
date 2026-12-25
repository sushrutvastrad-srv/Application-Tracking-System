package com.ats.applicant_tracking_system.service;

import com.ats.applicant_tracking_system.dto.LoginRequest;
import com.ats.applicant_tracking_system.dto.RegisterRequest;
import com.ats.applicant_tracking_system.dto.VerifyOtpRequest;
import com.ats.applicant_tracking_system.entity.User;
import com.ats.applicant_tracking_system.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.Random;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final JavaMailSender mailSender;

    public String registerUser(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            return "Email is already registered!";
        }

        // Generates a random 6-digit OTP (e.g., 048291)
        String otp = String.format("%06d", new Random().nextInt(999999));

        User user = new User();
        user.setFullName(request.getFullName());
        user.setEmail(request.getEmail());
        user.setPassword(request.getPassword());
        user.setRole(request.getRole());
        user.setIsVerfied(false);
        user.setOtp(otp);
        user.setOtpGeneratedTime(LocalDateTime.now());

        userRepository.save(user);
        sendOtpEmail(user.getEmail(), otp);

        return "Registration successful! Check your email for the 6-digit OTP.";
    }

    public String verifyOtp(VerifyOtpRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found with this email"));

        if (Boolean.TRUE.equals(user.getIsVerfied())) {
            return "Account is already verified!";
        }

        if (user.getOtp() == null || !user.getOtp().equals(request.getOtp())) {
            return "Invalid OTP! Please try again.";
        }

        long minutesElapsed = Duration.between(user.getOtpGeneratedTime(), LocalDateTime.now()).toMinutes();
        if (minutesElapsed > 10) {
            return "OTP has expired! Please request a new one.";
        }

        user.setIsVerfied(true);
        user.setOtp(null);
        userRepository.save(user);

        return "Email verified successfully! You can now log in.";
    }

    private void sendOtpEmail(String toEmail, String otp) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(toEmail);
        message.setSubject("ATS Account Verification - Your OTP");
        message.setText("Welcome to the Applicant Tracking System!\n\n"
                + "Your 6-digit verification OTP is: " + otp + "\n"
                + "This code expires in 10 minutes.");
        mailSender.send(message);
    }
    
    public String loginUser(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found with this email"));

        if (!user.getIsVerfied()) {
            return "Please verify your email with OTP before logging in.";
        }

        if (!user.getPassword().equals(request.getPassword())) {
            return "Invalid password!";
        }

        return "Login successful! Welcome, " + user.getFullName() + " (" + user.getRole() + ")";
    }
}