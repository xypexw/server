package com.example.lateserver.dto;

import lombok.Data;

@Data
public class AgentResponse {
    private Long id;
    private String name;
    private String email;
    private String phoneNumber;
    private String avatar;
}