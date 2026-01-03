package com.example.lateserver.security;

import com.example.lateserver.model.User;
import com.example.lateserver.repository.UserRepository;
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
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Component
@RequiredArgsConstructor
public class ClerkAuthenticationFilter extends OncePerRequestFilter {
    private final UserRepository userRepository;
    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {

        String authHeader = request.getHeader("Authorization");

        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            String token = authHeader.substring(7);

            try {
                // 1. Cắt chuỗi lấy phần giữa (Payload)
                String[] parts = token.split("\\.");
                if (parts.length >= 2) {
                    // 2. Giải mã Base64 ra chuỗi JSON
                    String payload = new String(Base64.getUrlDecoder().decode(parts[1]));

                    // Log để debug (xem chuỗi json thô)
                    logger.info("Clerk JWT payload raw: " + payload);

                    // 3. Dùng Regex để "móc" dữ liệu ra thay vì dùng Jackson
                    String clerkUserId = extractJsonValue(payload, "sub");
                    String email = extractJsonValue(payload, "email");

                    // Nếu không có email, thử tìm trường khác
                    if (email == null) {
                        email = extractJsonValue(payload, "primary_email_address");
                    }

                    // Fallback header
                    if (email == null || email.isEmpty()) {
                        email = request.getHeader("X-User-Email");
                    }

                    // --- ĐOẠN DƯỚI NÀY GIỮ NGUYÊN LOGIC CŨ CỦA BẠN ---
                    if (clerkUserId != null) {
                        Optional<User> userOptional = userRepository.findByClerkUserId(clerkUserId);
                        User user;

                        if (userOptional.isEmpty()) {
                            user = new User();
                            user.setClerkUserId(clerkUserId);
                            String userEmail = (email != null && !email.isEmpty()) ? email : clerkUserId + "@clerk.temp";
                            user.setEmail(userEmail);
                            user.setName(email != null ? email.split("@")[0] : "User");
                            user.setRole(User.Role.USER);
                            user = userRepository.save(user);
                        } else {
                            user = userOptional.get();
                            if (email != null && !email.isEmpty() && !email.equals(user.getEmail())) {
                                user.setEmail(email);
                                user.setName(email.split("@")[0]);
                                user = userRepository.save(user);
                            }
                        }

                        UserPrincipal userPrincipal = new UserPrincipal(user);
                        UsernamePasswordAuthenticationToken authentication =
                                new UsernamePasswordAuthenticationToken(
                                        userPrincipal,
                                        null,
                                        userPrincipal.getAuthorities()
                                );

                        SecurityContextHolder.getContext().setAuthentication(authentication);
                        filterChain.doFilter(request, response);
                        return;
                    }
                }
            } catch (Exception e) {
                logger.warn("Failed to parse Clerk JWT manually: " + e.getMessage());
            }
        }

        filterChain.doFilter(request, response);
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        String path = request.getRequestURI();
        return path.startsWith("/api/properties") && "GET".equals(request.getMethod());
    }

    // === HÀM HỖ TRỢ PARSE JSON BẰNG TAY (REGEX) ===
    private String extractJsonValue(String json, String key) {
        // Regex này tìm pattern: "key":"value" hoặc "key": "value"
        // Nó bỏ qua các khoảng trắng và lấy nội dung trong dấu ngoặc kép
        String regex = "\"" + key + "\"\\s*:\\s*\"([^\"]+)\"";
        Pattern pattern = Pattern.compile(regex);
        Matcher matcher = pattern.matcher(json);
        if (matcher.find()) {
            return matcher.group(1); // Trả về giá trị trong ngoặc
        }
        return null;
    }
}