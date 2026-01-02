package com.example.lateserver.security;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.realestate.model.User;
import com.realestate.repository.UserRepository;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Base64;
import java.util.Optional;

@Component
@RequiredArgsConstructor
public class ClerkAuthenticationFilter extends OncePerRequestFilter {

    private final UserRepository userRepository;
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {
        
        String authHeader = request.getHeader("Authorization");
        
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            String token = authHeader.substring(7);
            
            try {
                // Decode JWT payload (Clerk JWT format)
                String[] parts = token.split("\\.");
                if (parts.length >= 2) {
                    String payload = new String(Base64.getUrlDecoder().decode(parts[1]));
                    JsonNode claims = objectMapper.readTree(payload);
                    
                    // Log để debug
                    logger.info("Clerk JWT claims: " + claims.toString());
                    
                    // Extract user info from Clerk JWT
                    String clerkUserId = claims.has("sub") ? claims.get("sub").asText() : null;
                    
                    // Try to get email from multiple sources
                    String email = null;
                    
                    // 1. Try from JWT email claim
                    if (claims.has("email")) {
                        email = claims.get("email").asText();
                        logger.info("Email from JWT email claim: " + email);
                    }
                    
                    // 2. Try from JWT primary_email_address_id claim
                    if (email == null && claims.has("primary_email_address")) {
                        email = claims.get("primary_email_address").asText();
                        logger.info("Email from JWT primary_email_address: " + email);
                    }
                    
                    // 3. Try from header as fallback
                    if (email == null || email.isEmpty()) {
                        email = request.getHeader("X-User-Email");
                        if (email != null) {
                            logger.info("Email from header: " + email);
                        }
                    }
                    
                    if (clerkUserId != null) {
                        // Find or create user in database by Clerk User ID
                        Optional<User> userOptional = userRepository.findByClerkUserId(clerkUserId);
                        User user;
                        
                        if (userOptional.isEmpty()) {
                            // Create new user from Clerk data
                            user = new User();
                            user.setClerkUserId(clerkUserId);
                            // Use email if available, otherwise generate placeholder
                            String userEmail = (email != null && !email.isEmpty()) ? email : clerkUserId + "@clerk.temp";
                            user.setEmail(userEmail);
                            user.setName(email != null ? email.split("@")[0] : "User");
                            user.setRole(User.Role.USER);
                            user = userRepository.save(user);
                            logger.info("Created new user from Clerk ID: " + clerkUserId + ", email: " + userEmail);
                        } else {
                            user = userOptional.get();
                            // Update email if provided and different
                            if (email != null && !email.isEmpty() && !email.equals(user.getEmail())) {
                                user.setEmail(email);
                                user.setName(email.split("@")[0]);
                                user = userRepository.save(user);
                                logger.info("Updated user email: " + email);
                            }
                        }
                        
                        // Create UserPrincipal and set authentication
                        UserPrincipal userPrincipal = new UserPrincipal(user);
                        UsernamePasswordAuthenticationToken authentication = 
                            new UsernamePasswordAuthenticationToken(
                                userPrincipal, 
                                null, 
                                userPrincipal.getAuthorities()
                            );
                        
                        SecurityContextHolder.getContext().setAuthentication(authentication);
                        
                        // Continue filter chain after successful Clerk authentication
                        filterChain.doFilter(request, response);
                        return; // Important: Skip JwtAuthenticationFilter
                    }
                }
            } catch (Exception e) {
                // Invalid token - continue without authentication
                logger.warn("Failed to parse Clerk JWT: " + e.getMessage());
            }
        }
        
        filterChain.doFilter(request, response);
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        String path = request.getRequestURI();
        // Skip filter for public endpoints
        return path.startsWith("/api/properties") && "GET".equals(request.getMethod());
    }
}
