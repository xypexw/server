package com.example.lateserver.repository;

import com.realestate.model.Booking;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BookingRepository extends JpaRepository<Booking, Long> {
    
    Page<Booking> findByUserId(Long userId, Pageable pageable);
    
    Page<Booking> findByPropertyId(Long propertyId, Pageable pageable);
    
    // Owner queries
    Page<Booking> findByPropertyAgentId(Long agentId, Pageable pageable);
    Page<Booking> findByPropertyAgentIdAndPropertyId(Long agentId, Long propertyId, Pageable pageable);
    Page<Booking> findByPropertyAgentIdAndStatus(Long agentId, Booking.BookingStatus status, Pageable pageable);
    Page<Booking> findByPropertyAgentIdAndPropertyIdAndStatus(Long agentId, Long propertyId, Booking.BookingStatus status, Pageable pageable);
    
    // Count queries
    long countByPropertyIdIn(List<Long> propertyIds);
    long countByPropertyIdInAndStatus(List<Long> propertyIds, Booking.BookingStatus status);
    long countByStatus(Booking.BookingStatus status);
    
    // Admin queries
    Page<Booking> findByStatus(Booking.BookingStatus status, Pageable pageable);
    Page<Booking> findByPropertyIdAndStatus(Long propertyId, Booking.BookingStatus status, Pageable pageable);
    
    void deleteByPropertyId(Long propertyId);
}
