package com.example.lateserver.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardResponse {
    private long totalProperties;
    private long availableProperties;
    private long soldProperties;
    private long totalBookings;
    private long pendingBookings;
    private long confirmedBookings;
    private long totalViews;
    private long totalFavorites;
}
