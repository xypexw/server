package com.example.lateserver.dto;

import com.realestate.model.User;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserProfileResponse {
    private Long id;
    private String name;
    private String email;
    private String phoneNumber;
    private String avatar;
    private String role;

    public static UserProfileResponse fromEntity(User user) {
        // 1. Chặn null ngay từ đầu
        if (user == null) {
            return null;
        }

        // 2. Dùng Builder pattern cho code mạch lạc
        return UserProfileResponse.builder()
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .phoneNumber(user.getPhoneNumber())
                .avatar(user.getAvatar())
                // 3. Xử lý an toàn khi Role bị null
                .role(user.getRole() != null ? user.getRole().name() : null)
                .build();
    }
}
