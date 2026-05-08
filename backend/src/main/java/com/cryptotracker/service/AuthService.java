package com.cryptotracker.service;

import com.cryptotracker.dto.AuthResponse;
import com.cryptotracker.dto.LoginRequest;
import com.cryptotracker.dto.RefreshTokenRequest;
import com.cryptotracker.dto.RegisterRequest;
import com.cryptotracker.model.RefreshToken;
import com.cryptotracker.model.User;
import com.cryptotracker.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final RefreshTokenService refreshTokenService;
    private final AuthenticationManager authenticationManager;

    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("Email is already in use");
        }
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new IllegalArgumentException("Username is already taken");
        }

        User user = userRepository.save(User.builder()
                .username(request.getUsername())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .build());

        return buildResponse(user);
    }

    public AuthResponse login(LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        return buildResponse(user);
    }

    @Transactional(readOnly = false)
    public AuthResponse refresh(RefreshTokenRequest request) {
        RefreshToken rt = refreshTokenService.findByToken(request.getRefreshToken())
                .orElseThrow(() -> new IllegalArgumentException("Invalid refresh token"));

        if (rt.isExpired()) {
            refreshTokenService.delete(rt);
            throw new IllegalArgumentException("Refresh token expired — please log in again");
        }

        User user = rt.getUser();
        String newAccessToken = jwtService.generateToken(user);

        return AuthResponse.builder()
                .accessToken(newAccessToken)
                .refreshToken(rt.getToken())
                .email(user.getEmail())
                .username(user.getDisplayName())
                .build();
    }

    public void logout(String refreshToken) {
        refreshTokenService.findByToken(refreshToken)
                .ifPresent(refreshTokenService::delete);
    }

    private AuthResponse buildResponse(User user) {
        RefreshToken rt = refreshTokenService.create(user);
        return AuthResponse.builder()
                .accessToken(jwtService.generateToken(user))
                .refreshToken(rt.getToken())
                .email(user.getEmail())
                .username(user.getDisplayName())
                .build();
    }
}
