package com.example.lateserver.dto;

import com.example.lateserver.model.Booking;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BookingResponse {
    private Long id;
    private Long propertyId;
    private String propertyTitle;
    private LocalDateTime bookingDate;
    private String message;
    private String status;
    private LocalDateTime createdAt;

    public static BookingResponse fromEntity(Booking booking) {
        // 1. Kiểm tra null input
        if (booking == null) {
            return null;
        }

        // 2. Sử dụng Builder để code gọn hơn
        return BookingResponse.builder()
                .id(booking.getId())
                // 3. Kiểm tra null cho Property để tránh lỗi NullPointerException
                .propertyId(booking.getProperty() != null ? booking.getProperty().getId() : null)
                .propertyTitle(booking.getProperty() != null ? booking.getProperty().getTitle() : null)

                .bookingDate(booking.getBookingDate())
                .message(booking.getMessage())

                // 4. Kiểm tra null cho Enum status
                .status(booking.getStatus() != null ? booking.getStatus().name() : null)
                .createdAt(booking.getCreatedAt())
                .build();
    }
}
