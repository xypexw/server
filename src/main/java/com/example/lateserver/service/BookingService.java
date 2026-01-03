package com.example.lateserver.service;

import com.example.lateserver.dto.BookingRequest;
import com.example.lateserver.dto.BookingResponse;
import com.example.lateserver.model.Booking;
import com.example.lateserver.model.Property;
import com.example.lateserver.model.User;
import com.example.lateserver.repository.BookingRepository;
import com.example.lateserver.repository.PropertyRepository;
import com.example.lateserver.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class BookingService {
    
    private final BookingRepository bookingRepository;
    private final UserRepository userRepository;
    private final PropertyRepository propertyRepository;
    
    @Transactional
    public BookingResponse createBooking(Long userId, BookingRequest request) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new RuntimeException("User not found"));
        
        Property property = propertyRepository.findById(request.getPropertyId())
            .orElseThrow(() -> new RuntimeException("Property not found"));
        
        Booking booking = Booking.builder()
            .user(user)
            .property(property)
            .bookingDate(request.getBookingDate())
            .message(request.getMessage())
            .status(Booking.BookingStatus.PENDING)
            .build();
        
        booking = bookingRepository.save(booking);
        return BookingResponse.fromEntity(booking);
    }
    
    @Transactional(readOnly = true)
    public Page<BookingResponse> getUserBookings(Long userId, Pageable pageable) {
        return bookingRepository.findByUserId(userId, pageable)
            .map(BookingResponse::fromEntity);
    }
    
    @Transactional
    public void cancelBooking(Long bookingId, Long userId) {
        Booking booking = bookingRepository.findById(bookingId)
            .orElseThrow(() -> new RuntimeException("Booking not found"));
        
        if (!booking.getUser().getId().equals(userId)) {
            throw new RuntimeException("Unauthorized to cancel this booking");
        }
        
        if (booking.getStatus() != Booking.BookingStatus.PENDING) {
            throw new RuntimeException("Cannot cancel booking with status: " + booking.getStatus());
        }
        
        booking.setStatus(Booking.BookingStatus.CANCELLED);
        bookingRepository.save(booking);
    }
}
