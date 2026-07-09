package com.prepiq.service;

import com.prepiq.config.JwtService;
import com.prepiq.dto.*;
import com.prepiq.entity.PasswordResetToken;
import com.prepiq.entity.Role;
import com.prepiq.entity.User;
import com.prepiq.entity.State;
import com.prepiq.entity.District;
import com.prepiq.exception.BadRequestException;
import com.prepiq.exception.ResourceNotFoundException;
import com.prepiq.repository.PasswordResetTokenRepository;
import com.prepiq.repository.UserRepository;
import com.prepiq.repository.StateRepository;
import com.prepiq.repository.DistrictRepository;
import com.prepiq.repository.OtpVerificationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final RefreshTokenService refreshTokenService;
    private final StateRepository stateRepository;
    private final DistrictRepository districtRepository;
    private final SmsService smsService;
    private final OtpVerificationRepository otpVerificationRepository;
    private final PasswordResetTokenRepository passwordResetTokenRepository;
    private final EmailService emailService;

    @Value("${app.base-url:http://localhost:5173}")
    private String baseUrl;


    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new BadRequestException("Email is already registered");
        }

        String username = request.getUsername();
        if (username == null || username.trim().isEmpty()) {
            String baseUsername = request.getEmail().split("@")[0];
            if (baseUsername.length() > 40) {
                baseUsername = baseUsername.substring(0, 40);
            }
            username = baseUsername;
            int suffix = 1;
            while (userRepository.existsByUsername(username)) {
                username = baseUsername + suffix;
                suffix++;
            }
        } else {
            if (userRepository.existsByUsername(username)) {
                throw new BadRequestException("Username is already taken");
            }
        }

        Role userRole = Role.STUDENT; // Strictly STUDENT for public registration

        State state = null;
        if (request.getStateId() != null) {
            state = stateRepository.findById(request.getStateId())
                    .orElseThrow(() -> new BadRequestException("State not found"));
        }
        District district = null;
        if (request.getDistrictId() != null) {
            district = districtRepository.findById(request.getDistrictId())
                    .orElseThrow(() -> new BadRequestException("District not found"));
        }

        if (state != null && district != null && !district.getState().getId().equals(state.getId())) {
            throw new BadRequestException("Selected district does not belong to the selected state");
        }

        // Generate email verification token (24h expiry)
        String verificationToken = UUID.randomUUID().toString().replace("-", "")
                + UUID.randomUUID().toString().replace("-", "");
        verificationToken = verificationToken.substring(0, 64);

        User user = User.builder()
                .username(username)
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .fullName(request.getFullName())
                .role(userRole)
                .dailyStreak(0)
                .state(state)
                .district(district)
                .targetExam(request.getTargetExam())
                .onboardingCompleted(false)
                .emailVerified(false)
                .emailVerificationToken(verificationToken)
                .emailVerificationTokenExpiry(LocalDateTime.now().plusHours(24))
                .build();

        userRepository.save(user);

        // Send welcome email
        String dashboardLink = baseUrl + "/dashboard";
        try {
            emailService.sendWelcomeEmail(user.getEmail(), user.getFullName(), dashboardLink);
        } catch (Exception e) {
            // Non-blocking: log but don't fail registration
            org.slf4j.LoggerFactory.getLogger(AuthService.class)
                    .error("Failed to send welcome email to {}: {}", user.getEmail(), e.getMessage());
        }

        // Send verification email
        String verifyLink = baseUrl + "/verify-email?token=" + verificationToken;
        try {
            emailService.sendVerificationEmail(user.getEmail(), user.getFullName(), verifyLink);
        } catch (Exception e) {
            org.slf4j.LoggerFactory.getLogger(AuthService.class)
                    .error("Failed to send verification email to {}: {}", user.getEmail(), e.getMessage());
        }

        String jwtToken = jwtService.generateToken(user);
        com.prepiq.entity.RefreshToken refreshToken = refreshTokenService.createRefreshToken(user.getUsername());

        return AuthResponse.builder()
                .token(jwtToken)
                .refreshToken(refreshToken.getToken())
                .username(user.getUsername())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .role(user.getRole().name())
                .dailyStreak(user.getDailyStreak())
                .streakFreezeCount(user.getStreakFreezeCount())
                .stateId(user.getState() != null ? user.getState().getId() : null)
                .stateName(user.getState() != null ? user.getState().getName() : null)
                .districtId(user.getDistrict() != null ? user.getDistrict().getId() : null)
                .districtName(user.getDistrict() != null ? user.getDistrict().getName() : null)
                .onboardingCompleted(user.getOnboardingCompleted())
                .targetExam(user.getTargetExam())
                .dailyTargetQuestions(user.getDailyTargetQuestions())
                .emailVerified(false)
                .build();
    }

    @Transactional
    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.getUsername())
                .or(() -> userRepository.findByUsername(request.getUsername()))
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(user.getUsername(), request.getPassword())
        );

        // Update streak on login
        updateStreak(user);
        userRepository.save(user);

        String jwtToken = jwtService.generateToken(user);
        com.prepiq.entity.RefreshToken refreshToken = refreshTokenService.createRefreshToken(user.getUsername());

        return AuthResponse.builder()
                .token(jwtToken)
                .refreshToken(refreshToken.getToken())
                .username(user.getUsername())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .role(user.getRole().name())
                .dailyStreak(user.getDailyStreak())
                .streakFreezeCount(user.getStreakFreezeCount())
                .stateId(user.getState() != null ? user.getState().getId() : null)
                .stateName(user.getState() != null ? user.getState().getName() : null)
                .districtId(user.getDistrict() != null ? user.getDistrict().getId() : null)
                .districtName(user.getDistrict() != null ? user.getDistrict().getName() : null)
                .onboardingCompleted(user.getOnboardingCompleted())
                .targetExam(user.getTargetExam())
                .dailyTargetQuestions(user.getDailyTargetQuestions())
                .emailVerified(user.getEmailVerified() != null && user.getEmailVerified())
                .build();
    }

    @Transactional
    public TokenRefreshResponse refresh(TokenRefreshRequest request) {
        return refreshTokenService.findByToken(request.getRefreshToken())
                .map(refreshTokenService::verifyExpiration)
                .map(com.prepiq.entity.RefreshToken::getUser)
                .map(user -> {
                    String accessToken = jwtService.generateToken(user);
                    com.prepiq.entity.RefreshToken newRefreshToken = refreshTokenService.createRefreshToken(user.getUsername());
                    return TokenRefreshResponse.builder()
                            .accessToken(accessToken)
                            .refreshToken(newRefreshToken.getToken())
                            .build();
                })
                .orElseThrow(() -> new BadRequestException("Refresh token is not in database!"));
    }

    @Transactional
    public void forgotPassword(ForgotPasswordRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new ResourceNotFoundException("User with this email does not exist"));

        // Invalidate any existing tokens for this user
        passwordResetTokenRepository.deleteByUserEmail(user.getEmail());

        // Generate a cryptographically secure 64-char hex token
        String token = java.util.UUID.randomUUID().toString().replace("-", "")
                + java.util.UUID.randomUUID().toString().replace("-", "");
        token = token.substring(0, 64);

        PasswordResetToken resetToken = PasswordResetToken.builder()
                .token(token)
                .user(user)
                .expiryTime(LocalDateTime.now().plusMinutes(30))
                .used(false)
                .build();
        passwordResetTokenRepository.save(resetToken);

        // Build the reset link pointing to the frontend page
        String resetLink = baseUrl + "/forgot-password?token=" + token;
        String body = "Dear " + user.getFullName() + ",\n\n"
                + "You requested a password reset for your PrepIQ account.\n\n"
                + "Click the link below to reset your password (valid for 30 minutes):\n"
                + resetLink + "\n\n"
                + "If you did not request this, please ignore this email — your account is safe.\n\n"
                + "Team PrepIQ";
        emailService.sendEmail(user.getEmail(), "PrepIQ — Password Reset Request", body);
    }

    @Transactional
    public void resetPassword(ResetPasswordRequest request) {
        PasswordResetToken resetToken = passwordResetTokenRepository.findByToken(request.getToken())
                .orElseThrow(() -> new BadRequestException("Invalid or expired reset link. Please request a new one."));

        if (resetToken.isUsed()) {
            throw new BadRequestException("This reset link has already been used. Please request a new one.");
        }
        if (resetToken.getExpiryTime().isBefore(LocalDateTime.now())) {
            throw new BadRequestException("Reset link has expired. Please request a new password reset.");
        }

        User user = resetToken.getUser();
        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);

        // Invalidate the token immediately after use
        resetToken.setUsed(true);
        passwordResetTokenRepository.save(resetToken);
    }

    /**
     * Marks the user's email as verified.
     * Called by GET /auth/verify-email?token=xxx
     */
    @Transactional
    public void verifyEmail(String token) {
        User user = userRepository.findByEmailVerificationToken(token)
                .orElseThrow(() -> new BadRequestException("Invalid or already used verification link."));

        if (user.getEmailVerified() != null && user.getEmailVerified()) {
            throw new BadRequestException("Email is already verified.");
        }

        if (user.getEmailVerificationTokenExpiry() == null
                || user.getEmailVerificationTokenExpiry().isBefore(LocalDateTime.now())) {
            throw new BadRequestException("Verification link has expired. Please request a new one.");
        }

        user.setEmailVerified(true);
        user.setEmailVerificationToken(null);        // invalidate after use
        user.setEmailVerificationTokenExpiry(null);
        userRepository.save(user);
    }

    /**
     * Issues a fresh verification token and resends the verification email.
     * Called by POST /auth/resend-verification
     */
    @Transactional
    public void resendVerificationEmail(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("No account found with that email."));

        if (user.getEmailVerified() != null && user.getEmailVerified()) {
            throw new BadRequestException("Your email is already verified.");
        }

        // Rotate token and expiry
        String newToken = UUID.randomUUID().toString().replace("-", "")
                + UUID.randomUUID().toString().replace("-", "");
        newToken = newToken.substring(0, 64);
        user.setEmailVerificationToken(newToken);
        user.setEmailVerificationTokenExpiry(LocalDateTime.now().plusHours(24));
        userRepository.save(user);

        String verifyLink = baseUrl + "/verify-email?token=" + newToken;
        emailService.sendVerificationEmail(user.getEmail(), user.getFullName(), verifyLink);
    }

    @Transactional(readOnly = true)
    public UserDto getProfile(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return mapToUserDto(user);
    }

    @Transactional
    public UserDto updateProfile(String username, UserDto userDto) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        
        user.setFullName(userDto.getFullName());
        if (userDto.getEmail() != null && !userDto.getEmail().equalsIgnoreCase(user.getEmail())) {
            if (userRepository.existsByEmail(userDto.getEmail())) {
                throw new BadRequestException("Email is already taken");
            }
            user.setEmail(userDto.getEmail());
        }
        
        if (userDto.getStateId() != null) {
            State state = stateRepository.findById(userDto.getStateId())
                    .orElseThrow(() -> new BadRequestException("State not found"));
            user.setState(state);
        }

        if (userDto.getDistrictId() != null) {
            District district = districtRepository.findById(userDto.getDistrictId())
                    .orElseThrow(() -> new BadRequestException("District not found"));
            user.setDistrict(district);
        }

        if (userDto.getTargetExam() != null) {
            user.setTargetExam(userDto.getTargetExam());
        }

        if (userDto.getDailyTargetQuestions() != null) {
            user.setDailyTargetQuestions(userDto.getDailyTargetQuestions());
        }

        userRepository.save(user);
        return mapToUserDto(user);
    }

    @Transactional(readOnly = true)
    public List<UserDto> getAllUsers() {
        return userRepository.findAll().stream()
                .map(this::mapToUserDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public void changeUserRole(Long userId, String roleName) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        try {
            user.setRole(Role.valueOf(roleName.toUpperCase()));
            userRepository.save(user);
        } catch (IllegalArgumentException e) {
            throw new BadRequestException("Invalid role: " + roleName);
        }
    }

    @Transactional
    public void deleteUser(Long userId) {
        if (!userRepository.existsById(userId)) {
            throw new ResourceNotFoundException("User not found");
        }
        userRepository.deleteById(userId);
    }

    public void updateStreak(User user) {
        LocalDate today = LocalDate.now();
        LocalDate lastActive = user.getLastActiveDate();

        if (lastActive == null) {
            user.setDailyStreak(1);
            user.setLastStreakUpdatedDate(today);
        } else if (lastActive.equals(today.minusDays(1))) {
            if (user.getLastStreakUpdatedDate() == null || !user.getLastStreakUpdatedDate().equals(today)) {
                user.setDailyStreak(user.getDailyStreak() + 1);
                user.setLastStreakUpdatedDate(today);
            }
        } else if (!lastActive.equals(today)) {
            // Check if streak freeze is available to save the streak (within 2 days)
            if (lastActive.equals(today.minusDays(2)) && user.getStreakFreezeCount() != null && user.getStreakFreezeCount() > 0) {
                user.setStreakFreezeCount(user.getStreakFreezeCount() - 1);
                // Keep the current dailyStreak and increment it for today
                user.setDailyStreak(user.getDailyStreak() + 1);
                user.setLastStreakUpdatedDate(today);
            } else {
                user.setDailyStreak(1);
                user.setLastStreakUpdatedDate(today);
            }
        }
        user.setLastActiveDate(today);
    }

    private UserDto mapToUserDto(User user) {
        return UserDto.builder()
                .id(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .role(user.getRole().name())
                .dailyStreak(user.getDailyStreak())
                .streakFreezeCount(user.getStreakFreezeCount())
                .stateId(user.getState() != null ? user.getState().getId() : null)
                .stateName(user.getState() != null ? user.getState().getName() : null)
                .districtId(user.getDistrict() != null ? user.getDistrict().getId() : null)
                .districtName(user.getDistrict() != null ? user.getDistrict().getName() : null)
                .targetExam(user.getTargetExam())
                .onboardingCompleted(user.getOnboardingCompleted())
                .dailyTargetQuestions(user.getDailyTargetQuestions())
                .createdAt(user.getCreatedAt().format(DateTimeFormatter.ISO_LOCAL_DATE_TIME))
                .emailVerified(user.getEmailVerified() != null && user.getEmailVerified())
                .build();
    }

    @Transactional
    public UserDto onboard(String username, OnboardingRequest request) {
        User user = userRepository.findByEmail(username)
                .or(() -> userRepository.findByUsername(username))
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        State state = stateRepository.findById(request.getStateId())
                .orElseThrow(() -> new BadRequestException("State not found"));
        District district = districtRepository.findById(request.getDistrictId())
                .orElseThrow(() -> new BadRequestException("District not found"));

        if (!district.getState().getId().equals(state.getId())) {
            throw new BadRequestException("Selected district does not belong to the selected state");
        }

        user.setState(state);
        user.setDistrict(district);
        user.setTargetExam(request.getTargetExam());
        user.setOnboardingCompleted(true);

        userRepository.save(user);
        return mapToUserDto(user);
    }

    @Transactional
    public UserDto createAdminUser(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new BadRequestException("Email is already registered");
        }

        String username = request.getUsername();
        if (username == null || username.trim().isEmpty()) {
            String baseUsername = request.getEmail().split("@")[0];
            if (baseUsername.length() > 40) {
                baseUsername = baseUsername.substring(0, 40);
            }
            username = baseUsername;
            int suffix = 1;
            while (userRepository.existsByUsername(username)) {
                username = baseUsername + suffix;
                suffix++;
            }
        } else {
            if (userRepository.existsByUsername(username)) {
                throw new BadRequestException("Username is already taken");
            }
        }

        Role userRole = Role.STUDENT;
        if (request.getRole() != null) {
            try {
                userRole = Role.valueOf(request.getRole().toUpperCase());
            } catch (IllegalArgumentException e) {
                throw new BadRequestException("Invalid role. Role must be STUDENT or ADMIN");
            }
        }

        State state = null;
        if (request.getStateId() != null) {
            state = stateRepository.findById(request.getStateId()).orElse(null);
        }
        District district = null;
        if (request.getDistrictId() != null) {
            district = districtRepository.findById(request.getDistrictId()).orElse(null);
        }

        User user = User.builder()
                .username(username)
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .fullName(request.getFullName())
                .role(userRole)
                .dailyStreak(0)
                .state(state)
                .district(district)
                .onboardingCompleted(state != null && district != null)
                .build();

        userRepository.save(user);
        return mapToUserDto(user);
    }

    @Transactional
    public UserDto buyStreakFreeze(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        user.setStreakFreezeCount((user.getStreakFreezeCount() != null ? user.getStreakFreezeCount() : 0) + 1);
        userRepository.save(user);
        return mapToUserDto(user);
    }

    @Transactional
    public UserDto recoverStreak(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        LocalDate today = LocalDate.now();
        LocalDate lastActive = user.getLastActiveDate();

        if (lastActive != null && lastActive.equals(today.minusDays(2)) && user.getStreakFreezeCount() != null && user.getStreakFreezeCount() > 0) {
            user.setStreakFreezeCount(user.getStreakFreezeCount() - 1);
            user.setDailyStreak(user.getDailyStreak() + 1);
            user.setLastStreakUpdatedDate(today);
            user.setLastActiveDate(today);
            userRepository.save(user);
        } else if (lastActive != null && !lastActive.equals(today) && !lastActive.equals(today.minusDays(1))) {
            if (user.getStreakFreezeCount() != null && user.getStreakFreezeCount() > 0) {
                user.setStreakFreezeCount(user.getStreakFreezeCount() - 1);
                user.setLastStreakUpdatedDate(today);
                user.setLastActiveDate(today);
                userRepository.save(user);
            }
        }
        return mapToUserDto(user);
    }

    @Transactional
    public void sendOtp(String mobile) {
        // Generate a 6-digit random code
        String otp = String.format("%06d", new java.util.Random().nextInt(1000000));
        LocalDateTime expiry = LocalDateTime.now().plusMinutes(5); // 5 minute validity

        // Clean up previous values
        otpVerificationRepository.deleteByMobile(mobile);

        com.prepiq.entity.OtpVerification verification = com.prepiq.entity.OtpVerification.builder()
                .mobile(mobile)
                .otpCode(otp)
                .expiryTime(expiry)
                .build();
        otpVerificationRepository.save(verification);

        // Send OTP via SMS
        smsService.sendOtp(mobile, otp);
    }

    @Transactional
    public AuthResponse loginWithOtp(OtpLoginRequest request) {
        com.prepiq.entity.OtpVerification verification = otpVerificationRepository.findFirstByMobileOrderByExpiryTimeDesc(request.getMobile())
                .orElseThrow(() -> new BadRequestException("No OTP requested for this mobile number"));

        if (verification.getExpiryTime().isBefore(LocalDateTime.now())) {
            throw new BadRequestException("OTP has expired. Please request a new one.");
        }

        if (!verification.getOtpCode().equals(request.getOtp())) {
            throw new BadRequestException("Incorrect OTP. Please check and try again.");
        }

        // Clean up OTP after successful validation
        otpVerificationRepository.delete(verification);

        // Retrieve user by mobile
        User user = userRepository.findByMobile(request.getMobile())
                .orElseGet(() -> {
                    // Auto-registration on OTP login
                    String defaultUsername = "user_" + request.getMobile();
                    String defaultEmail = request.getMobile() + "@prepiq-otp.in";
                    
                    User newUser = User.builder()
                            .username(defaultUsername)
                            .email(defaultEmail)
                            .password(passwordEncoder.encode(java.util.UUID.randomUUID().toString()))
                            .fullName("Aspirant (" + request.getMobile() + ")")
                            .mobile(request.getMobile())
                            .role(Role.STUDENT)
                            .dailyStreak(0)
                            .onboardingCompleted(false)
                            .build();
                    return userRepository.save(newUser);
                });

        // Update streak on login
        updateStreak(user);
        userRepository.save(user);

        String jwtToken = jwtService.generateToken(user);
        com.prepiq.entity.RefreshToken refreshToken = refreshTokenService.createRefreshToken(user.getUsername());

        return AuthResponse.builder()
                .token(jwtToken)
                .refreshToken(refreshToken.getToken())
                .username(user.getUsername())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .role(user.getRole().name())
                .dailyStreak(user.getDailyStreak())
                .streakFreezeCount(user.getStreakFreezeCount())
                .stateId(user.getState() != null ? user.getState().getId() : null)
                .stateName(user.getState() != null ? user.getState().getName() : null)
                .districtId(user.getDistrict() != null ? user.getDistrict().getId() : null)
                .districtName(user.getDistrict() != null ? user.getDistrict().getName() : null)
                .onboardingCompleted(user.getOnboardingCompleted())
                .targetExam(user.getTargetExam())
                .dailyTargetQuestions(user.getDailyTargetQuestions())
                .build();
    }
}
