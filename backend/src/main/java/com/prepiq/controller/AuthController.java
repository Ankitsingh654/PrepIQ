package com.prepiq.controller;

import com.prepiq.dto.*;
import com.prepiq.service.AuthService;
import com.prepiq.config.RateLimitConfig;
import io.github.bucket4j.Bucket;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
@Tag(name = "Authentication", description = "Endpoints for user registration, login, password resets and profile updates")
public class AuthController {

    private final AuthService authService;
    private final RateLimitConfig rateLimitConfig;

    @PostMapping("/register")
    @Operation(summary = "Register a new student or admin user")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.ok(authService.register(request));
    }

    @PostMapping("/login")
    @Operation(summary = "Authenticate a user and return a JWT token")
    public ResponseEntity<AuthResponse> login(
            @Valid @RequestBody LoginRequest request,
            HttpServletRequest httpRequest
    ) {
        Bucket bucket = rateLimitConfig.resolveLoginBucket(httpRequest.getRemoteAddr());
        if (!bucket.tryConsume(1)) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS).build();
        }
        return ResponseEntity.ok(authService.login(request));
    }

    @PostMapping("/refresh")
    @Operation(summary = "Get a new access token using a refresh token")
    public ResponseEntity<TokenRefreshResponse> refresh(@Valid @RequestBody TokenRefreshRequest request) {
        return ResponseEntity.ok(authService.refresh(request));
    }

    @PostMapping("/forgot-password")
    @Operation(summary = "Initiate password recovery process")
    public ResponseEntity<String> forgotPassword(
            @Valid @RequestBody ForgotPasswordRequest request,
            HttpServletRequest httpRequest
    ) {
        Bucket bucket = rateLimitConfig.resolveForgotPasswordBucket(httpRequest.getRemoteAddr());
        if (!bucket.tryConsume(1)) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                    .body("Too many password reset requests. Please wait before trying again.");
        }
        authService.forgotPassword(request);
        return ResponseEntity.ok("Verification email is sent if the email exists");
    }

    @PostMapping("/reset-password")
    @Operation(summary = "Reset password using credentials")
    public ResponseEntity<String> resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
        authService.resetPassword(request);
        return ResponseEntity.ok("Password has been reset successfully");
    }

    @GetMapping("/verify-email")
    @Operation(summary = "Verify user email address using the link sent after registration")
    public ResponseEntity<String> verifyEmail(@RequestParam String token) {
        authService.verifyEmail(token);
        return ResponseEntity.ok("Email verified successfully. You can now enjoy full access to PrepIQ!");
    }

    @PostMapping("/resend-verification")
    @Operation(summary = "Resend the email verification link to the user's registered address")
    public ResponseEntity<String> resendVerification(@RequestParam String email) {
        authService.resendVerificationEmail(email);
        return ResponseEntity.ok("Verification email resent. Please check your inbox.");
    }

    @GetMapping("/profile")
    @Operation(summary = "Retrieve current logged-in user profile")
    public ResponseEntity<UserDto> getProfile(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(authService.getProfile(userDetails.getUsername()));
    }

    @PutMapping("/profile")
    @Operation(summary = "Update current user profile info")
    public ResponseEntity<UserDto> updateProfile(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody UserDto profileDto
    ) {
        return ResponseEntity.ok(authService.updateProfile(userDetails.getUsername(), profileDto));
    }

    @PostMapping("/onboard")
    @Operation(summary = "Complete profile setup onboarding wizard")
    public ResponseEntity<UserDto> onboard(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody OnboardingRequest request
    ) {
        return ResponseEntity.ok(authService.onboard(userDetails.getUsername(), request));
    }

    @PostMapping("/streak/freeze")
    @Operation(summary = "Purchase a streak freeze token")
    public ResponseEntity<UserDto> buyStreakFreeze(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(authService.buyStreakFreeze(userDetails.getUsername()));
    }

    @PostMapping("/streak/recover")
    @Operation(summary = "Use a streak freeze to recover a missed daily streak")
    public ResponseEntity<UserDto> recoverStreak(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(authService.recoverStreak(userDetails.getUsername()));
    }

    @PostMapping("/otp/send")
    @Operation(summary = "Send a verification OTP to a mobile phone number")
    public ResponseEntity<String> sendOtp(
            @Valid @RequestBody OtpSendRequest request,
            HttpServletRequest httpRequest
    ) {
        Bucket bucket = rateLimitConfig.resolveOtpBucket(httpRequest.getRemoteAddr());
        if (!bucket.tryConsume(1)) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                    .body("Too many OTP requests. Please wait before retrying.");
        }
        authService.sendOtp(request.getMobile());
        return ResponseEntity.ok("OTP has been dispatched successfully");
    }

    @PostMapping("/otp/login")
    @Operation(summary = "Authenticate user with a verification OTP code")
    public ResponseEntity<AuthResponse> loginWithOtp(@Valid @RequestBody OtpLoginRequest request) {
        return ResponseEntity.ok(authService.loginWithOtp(request));
    }
}
