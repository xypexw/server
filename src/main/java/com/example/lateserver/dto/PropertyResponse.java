package com.example.lateserver.dto;

import com.example.lateserver.model.Property;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class PropertyResponse {
    private Long id;
    private String title;
    private String description;
    private BigDecimal price;
    private String location;
    private String address;
    private String city;
    private String district;
    private String type;
    private Double area;
    private Integer bedrooms;
    private Integer bathrooms;
    private List<String> images;
    private String status;
    private AgentInfo agent;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @Data
    public static class AgentInfo {
        private Long id;
        private String name;
        private String email;
        private String phoneNumber;
        private String avatar;
    }

    public static PropertyResponse fromEntity(Property property) {
        PropertyResponse response = new PropertyResponse();
        response.setId(property.getId());
        response.setTitle(property.getTitle());
        response.setDescription(property.getDescription());
        response.setPrice(property.getPrice());
        response.setLocation(property.getLocation());
        response.setAddress(property.getAddress());
        response.setCity(property.getCity());
        response.setDistrict(property.getDistrict());
        response.setType(property.getType().name());
        response.setArea(property.getArea());
        response.setBedrooms(property.getBedrooms());
        response.setBathrooms(property.getBathrooms());
        response.setImages(property.getImages());
        response.setStatus(property.getStatus().name());
        response.setCreatedAt(property.getCreatedAt());
        response.setUpdatedAt(property.getUpdatedAt());

        if (property.getAgent() != null) {
            AgentInfo agentInfo = new AgentInfo();
            agentInfo.setId(property.getAgent().getId());
            agentInfo.setName(property.getAgent().getName());
            agentInfo.setEmail(property.getAgent().getEmail());
            agentInfo.setPhoneNumber(property.getAgent().getPhoneNumber());
            agentInfo.setAvatar(property.getAgent().getAvatar());
            response.setAgent(agentInfo);
        }

        return response;
    }
}