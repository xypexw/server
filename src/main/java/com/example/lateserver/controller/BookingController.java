package com.example.lateserver.controller;

import com.example.lateserver.dto.BookingRequest;
import com.example.lateserver.dto.BookingResponse;
import com.example.lateserver.security.UserPrincipal;
import com.example.lateserver.service.BookingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/bookings")
@RequiredArgsConstructor
public class BookingController {

    private final BookingService bookingService;

    @PostMapping
    public ResponseEntity<BookingResponse> createBooking(
        @Valid @RequestBody BookingRequest request,
        @AuthenticationPrincipal UserPrincipal userPrincipal
    ) {
        BookingResponse booking = bookingService.createBooking(
            userPrincipal.getUser().getId(),
            request
        );
        return ResponseEntity.ok(booking);
    }

    @GetMapping
    public ResponseEntity<Page<BookingResponse>> getUserBookings(
        @AuthenticationPrincipal UserPrincipal userPrincipal,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "10") int size
    ) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<BookingResponse> bookings = bookingService.getUserBookings(
            userPrincipal.getUser().getId(),
            pageable
        );
        return ResponseEntity.ok(bookings);
    }

    @DeleteMapping("/{bookingId}")
    public ResponseEntity<Map<String, String>> cancelBooking(
        @PathVariable Long bookingId,
        @AuthenticationPrincipal UserPrincipal userPrincipal
    ) {
        bookingService.cancelBooking(bookingId, userPrincipal.getUser().getId());
        return ResponseEntity.ok(Map.of("message", "Booking cancelled successfully"));
    }
}
