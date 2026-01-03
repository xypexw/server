package com.example.lateserver.dto;

import com.example.lateserver.model.Property;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PropertyRequest {
    
    @NotBlank(message = "Title is required")
    @Size(max = 255, message = "Title must be less than 255 characters")
    private String title;
    
    @NotBlank(message = "Description is required")
    private String description;
    
    @NotNull(message = "Price is required")
    @DecimalMin(value = "0", message = "Price must be positive")
    private BigDecimal price;
    
    @NotNull(message = "Area is required")
    @Min(value = 1, message = "Area must be at least 1")
    private Double area;
    
    @NotBlank(message = "Address is required")
    private String address;
    
    @NotBlank(message = "City is required")
    private String city;
    
    private String district;
    
    private String location; // Google Maps coordinates
    
    @NotNull(message = "Property type is required")
    private Property.PropertyType type;
    
    @Min(value = 0, message = "Bedrooms must be non-negative")
    private Integer bedrooms;
    
    @Min(value = 0, message = "Bathrooms must be non-negative")
    private Integer bathrooms;
    
    private List<String> images; // List of image URLs
}
