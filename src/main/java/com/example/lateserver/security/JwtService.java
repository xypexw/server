package com.example.lateserver.security;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.InvalidKeyException;
import java.security.NoSuchAlgorithmException;
import java.util.Base64;
import java.util.Date;

@Service
public class JwtService {

    @Value("${jwt.secret}")
    private String secretKey; // Đảm bảo chuỗi này dài ít nhất 32 ký tự nhé

    @Value("${jwt.expiration}")
    private long jwtExpiration;

    private static final String HEADER = "{\"alg\":\"HS256\",\"typ\":\"JWT\"}";

    // 1. Tạo Token
    public String generateToken(UserDetails userDetails) {
        long nowMillis = System.currentTimeMillis();
        long expMillis = nowMillis + jwtExpiration;

        // Tạo Payload JSON thủ công (Vì bạn không thích thư viện)
        // Format: {"sub":"username", "iat":123456, "exp":123456}
        String payload = String.format(
                "{\"sub\":\"%s\",\"iat\":%d,\"exp\":%d}",
                userDetails.getUsername(),
                nowMillis / 1000,
                expMillis / 1000
        );

        return createToken(HEADER, payload);
    }

    // 2. Kiểm tra Token có hợp lệ không
    public boolean isTokenValid(String token, UserDetails userDetails) {
        String username = extractUsername(token);
        return (username.equals(userDetails.getUsername()) && !isTokenExpired(token));
    }

    // 3. Lấy Username từ Token
    public String extractUsername(String token) {
        String payload = decodePayload(token);
        return extractJsonValue(payload, "sub");
    }

    // --- CÁC HÀM XỬ LÝ NGẦM (PRIVATE) ---

    private String createToken(String header, String payload) {
        String encodedHeader = encodeBase64(header);
        String encodedPayload = encodeBase64(payload);
        String signature = hmacSha256(encodedHeader + "." + encodedPayload, secretKey);

        return encodedHeader + "." + encodedPayload + "." + signature;
    }

    private boolean isTokenExpired(String token) {
        String payload = decodePayload(token);
        String expStr = extractJsonValue(payload, "exp");
        if (expStr == null) return true;

        long exp = Long.parseLong(expStr) * 1000; // Đổi về milliseconds
        return new Date().after(new Date(exp));
    }

    private String decodePayload(String token) {
        String[] parts = token.split("\\.");
        if (parts.length < 2) throw new IllegalArgumentException("Invalid Token");
        return new String(Base64.getUrlDecoder().decode(parts[1]), StandardCharsets.UTF_8);
    }

    // Hàm ký HMAC-SHA256 thủ công
    private String hmacSha256(String data, String secret) {
        try {
            Mac sha256_HMAC = Mac.getInstance("HmacSHA256");
            SecretKeySpec secret_key = new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256");
            sha256_HMAC.init(secret_key);
            byte[] rawHmac = sha256_HMAC.doFinal(data.getBytes(StandardCharsets.UTF_8));
            return Base64.getUrlEncoder().withoutPadding().encodeToString(rawHmac);
        } catch (NoSuchAlgorithmException | InvalidKeyException e) {
            throw new RuntimeException("Lỗi ký Token", e);
        }
    }

    private String encodeBase64(String data) {
        return Base64.getUrlEncoder().withoutPadding().encodeToString(data.getBytes(StandardCharsets.UTF_8));
    }

    // Hàm "móc" dữ liệu từ chuỗi JSON bằng Regex (để khỏi dùng Jackson)
    private String extractJsonValue(String json, String key) {
        String search = "\"" + key + "\":";
        int start = json.indexOf(search);
        if (start == -1) return null;

        start += search.length();

        // Nếu giá trị là chuỗi (có ngoặc kép)
        if (json.charAt(start) == '"') {
            start++;
            int end = json.indexOf("\"", start);
            return json.substring(start, end);
        }
        // Nếu giá trị là số (iat, exp)
        else {
            int end = start;
            while (end < json.length() && (Character.isDigit(json.charAt(end)))) {
                end++;
            }
            return json.substring(start, end);
        }
    }
}