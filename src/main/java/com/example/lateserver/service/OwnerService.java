package com.example.lateserver.service;

import com.example.lateserver.dto.*;
import com.example.lateserver.exception.ResourceNotFoundException;
import com.example.lateserver.exception.UnauthorizedException;
import com.example.lateserver.model.*;
import com.example.lateserver.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class OwnerService {
    
    private final PropertyRepository propertyRepository;
    private final BookingRepository bookingRepository;
    private final FavoriteRepository favoriteRepository;
    private final UserRepository userRepository;
    
    // ============ DASHBOARD ============
    
    public DashboardResponse getDashboard(Long ownerId) {
        User user = userRepository.findById(ownerId)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        
        boolean isAdmin = user.getRole() == User.Role.ADMIN;
        
        long totalProperties;
        long availableProperties;
        long soldProperties;
        long totalBookings;
        long pendingBookings;
        long confirmedBookings;
        long totalFavorites;
        
        if (isAdmin) {
            // Admin sees all properties and bookings
            totalProperties = propertyRepository.count();
            availableProperties = propertyRepository.countByStatus(Property.PropertyStatus.AVAILABLE);
            soldProperties = propertyRepository.countByStatus(Property.PropertyStatus.SOLD);
            totalBookings = bookingRepository.count();
            pendingBookings = bookingRepository.countByStatus(Booking.BookingStatus.PENDING);
            confirmedBookings = bookingRepository.countByStatus(Booking.BookingStatus.CONFIRMED);
            totalFavorites = favoriteRepository.count();
        } else {
            // Agent/Owner sees only their properties and bookings
            totalProperties = propertyRepository.countByAgentId(ownerId);
            availableProperties = propertyRepository.countByAgentIdAndStatus(ownerId, Property.PropertyStatus.AVAILABLE);
            soldProperties = propertyRepository.countByAgentIdAndStatus(ownerId, Property.PropertyStatus.SOLD);
            
            List<Property> ownerProperties = propertyRepository.findByAgentId(ownerId);
            List<Long> propertyIds = ownerProperties.stream().map(Property::getId).toList();
            
            totalBookings = propertyIds.isEmpty() ? 0 : bookingRepository.countByPropertyIdIn(propertyIds);
            pendingBookings = propertyIds.isEmpty() ? 0 : bookingRepository.countByPropertyIdInAndStatus(propertyIds, Booking.BookingStatus.PENDING);
            confirmedBookings = propertyIds.isEmpty() ? 0 : bookingRepository.countByPropertyIdInAndStatus(propertyIds, Booking.BookingStatus.CONFIRMED);
            totalFavorites = propertyIds.isEmpty() ? 0 : favoriteRepository.countByPropertyIdIn(propertyIds);
        }
        
        return DashboardResponse.builder()
            .totalProperties(totalProperties)
            .availableProperties(availableProperties)
            .soldProperties(soldProperties)
            .totalBookings(totalBookings)
            .pendingBookings(pendingBookings)
            .confirmedBookings(confirmedBookings)
            .totalViews(0) // TODO: Implement view tracking
            .totalFavorites(totalFavorites)
            .build();
    }
    
    // ============ PROPERTY MANAGEMENT ============
    
    @Transactional
    public PropertyResponse createProperty(Long ownerId, PropertyRequest request) {
        User agent = userRepository.findById(ownerId)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        
        Property property = Property.builder()
            .title(request.getTitle())
            .description(request.getDescription())
            .price(request.getPrice())
            .area(request.getArea())
            .address(request.getAddress())
            .city(request.getCity())
            .district(request.getDistrict())
            .location(request.getLocation())
            .type(request.getType())
            .bedrooms(request.getBedrooms())
            .bathrooms(request.getBathrooms())
            .status(Property.PropertyStatus.AVAILABLE)
            .agent(agent)
            .images(request.getImages() != null ? new ArrayList<>(request.getImages()) : new ArrayList<>())
            .build();
        
        property = propertyRepository.save(property);
        
        return mapToPropertyResponse(property);
    }
    
    public Page<PropertyResponse> getOwnerProperties(Long ownerId, String status, Pageable pageable) {
        Page<Property> properties;
        
        if (status != null && !status.isEmpty()) {
            Property.PropertyStatus propertyStatus = Property.PropertyStatus.valueOf(status.toUpperCase());
            properties = propertyRepository.findByAgentIdAndStatus(ownerId, propertyStatus, pageable);
        } else {
            properties = propertyRepository.findByAgentId(ownerId, pageable);
        }
        
        return properties.map(this::mapToPropertyResponse);
    }
    
    public PropertyResponse getOwnerProperty(Long propertyId, Long ownerId) {
        Property property = propertyRepository.findById(propertyId)
            .orElseThrow(() -> new ResourceNotFoundException("Property not found"));
        
        if (!property.getAgent().getId().equals(ownerId)) {
            throw new UnauthorizedException("You don't have permission to view this property");
        }
        
        return mapToPropertyResponse(property);
    }
    
    @Transactional
    public PropertyResponse updateProperty(Long propertyId, Long ownerId, PropertyRequest request) {
        Property property = propertyRepository.findById(propertyId)
            .orElseThrow(() -> new ResourceNotFoundException("Property not found"));
        
        if (!property.getAgent().getId().equals(ownerId)) {
            throw new UnauthorizedException("You don't have permission to update this property");
        }
        
        property.setTitle(request.getTitle());
        property.setDescription(request.getDescription());
        property.setPrice(request.getPrice());
        property.setArea(request.getArea());
        property.setAddress(request.getAddress());
        property.setCity(request.getCity());
        property.setDistrict(request.getDistrict());
        property.setLocation(request.getLocation());
        property.setType(request.getType());
        property.setBedrooms(request.getBedrooms());
        property.setBathrooms(request.getBathrooms());
        
        // Update images if provided
        if (request.getImages() != null) {
            property.setImages(new ArrayList<>(request.getImages()));
        }
        
        property = propertyRepository.save(property);
        return mapToPropertyResponse(property);
    }
    
    @Transactional
    public void deleteProperty(Long propertyId, Long ownerId) {
        Property property = propertyRepository.findById(propertyId)
            .orElseThrow(() -> new ResourceNotFoundException("Property not found"));
        
        if (!property.getAgent().getId().equals(ownerId)) {
            throw new UnauthorizedException("You don't have permission to delete this property");
        }
        
        // Delete related data
        favoriteRepository.deleteByPropertyId(propertyId);
        bookingRepository.deleteByPropertyId(propertyId);
        
        propertyRepository.delete(property);
    }
    
    @Transactional
    public PropertyResponse updatePropertyStatus(Long propertyId, Long ownerId, String status) {
        Property property = propertyRepository.findById(propertyId)
            .orElseThrow(() -> new ResourceNotFoundException("Property not found"));
        
        if (!property.getAgent().getId().equals(ownerId)) {
            throw new UnauthorizedException("You don't have permission to update this property");
        }
        
        property.setStatus(Property.PropertyStatus.valueOf(status.toUpperCase()));
        property = propertyRepository.save(property);
        
        return mapToPropertyResponse(property);
    }
    
    // ============ BOOKING MANAGEMENT ============
    
    public Page<BookingResponse> getOwnerBookings(Long ownerId, Long propertyId, String status, Pageable pageable) {
        User user = userRepository.findById(ownerId)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        
        boolean isAdmin = user.getRole() == User.Role.ADMIN;
        Page<Booking> bookings;
        
        if (isAdmin) {
            // Admin sees all bookings
            if (propertyId != null && status != null) {
                Booking.BookingStatus bookingStatus = Booking.BookingStatus.valueOf(status.toUpperCase());
                bookings = bookingRepository.findByPropertyIdAndStatus(propertyId, bookingStatus, pageable);
            } else if (propertyId != null) {
                bookings = bookingRepository.findByPropertyId(propertyId, pageable);
            } else if (status != null) {
                Booking.BookingStatus bookingStatus = Booking.BookingStatus.valueOf(status.toUpperCase());
                bookings = bookingRepository.findByStatus(bookingStatus, pageable);
            } else {
                bookings = bookingRepository.findAll(pageable);
            }
        } else {
            // Agent/Owner sees only bookings for their properties
            if (propertyId != null && status != null) {
                Booking.BookingStatus bookingStatus = Booking.BookingStatus.valueOf(status.toUpperCase());
                bookings = bookingRepository.findByPropertyAgentIdAndPropertyIdAndStatus(ownerId, propertyId, bookingStatus, pageable);
            } else if (propertyId != null) {
                bookings = bookingRepository.findByPropertyAgentIdAndPropertyId(ownerId, propertyId, pageable);
            } else if (status != null) {
                Booking.BookingStatus bookingStatus = Booking.BookingStatus.valueOf(status.toUpperCase());
                bookings = bookingRepository.findByPropertyAgentIdAndStatus(ownerId, bookingStatus, pageable);
            } else {
                bookings = bookingRepository.findByPropertyAgentId(ownerId, pageable);
            }
        }
        
        return bookings.map(this::mapToBookingResponse);
    }
    
    @Transactional
    public BookingResponse updateBookingStatus(Long bookingId, Long ownerId, String status) {
        User user = userRepository.findById(ownerId)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        
        Booking booking = bookingRepository.findById(bookingId)
            .orElseThrow(() -> new ResourceNotFoundException("Booking not found"));
        
        boolean isAdmin = user.getRole() == User.Role.ADMIN;
        
        // Admin can update any booking, others can only update their property bookings
        if (!isAdmin && !booking.getProperty().getAgent().getId().equals(ownerId)) {
            throw new UnauthorizedException("You don't have permission to update this booking");
        }
        
        booking.setStatus(Booking.BookingStatus.valueOf(status.toUpperCase()));
        booking = bookingRepository.save(booking);
        
        return mapToBookingResponse(booking);
    }
    
    // ============ MAPPERS ============
    
    private PropertyResponse mapToPropertyResponse(Property property) {
        PropertyResponse response = new PropertyResponse();
        response.setId(property.getId());
        response.setTitle(property.getTitle());
        response.setDescription(property.getDescription());
        response.setPrice(property.getPrice());
        response.setArea(property.getArea());
        response.setAddress(property.getAddress());
        response.setCity(property.getCity());
        response.setDistrict(property.getDistrict());
        response.setLocation(property.getLocation());
        response.setType(property.getType().name());
        response.setBedrooms(property.getBedrooms());
        response.setBathrooms(property.getBathrooms());
        response.setStatus(property.getStatus().name());
        response.setImages(property.getImages() != null ? property.getImages() : List.of());
        response.setCreatedAt(property.getCreatedAt());
        response.setUpdatedAt(property.getUpdatedAt());
        
        if (property.getAgent() != null) {
            PropertyResponse.AgentInfo agentInfo = new PropertyResponse.AgentInfo();
            agentInfo.setId(property.getAgent().getId());
            agentInfo.setName(property.getAgent().getName());
            agentInfo.setEmail(property.getAgent().getEmail());
            agentInfo.setPhoneNumber(property.getAgent().getPhoneNumber());
            agentInfo.setAvatar(property.getAgent().getAvatar());
            response.setAgent(agentInfo);
        }
        
        return response;
    }
    
    private BookingResponse mapToBookingResponse(Booking booking) {
        BookingResponse response = new BookingResponse();
        response.setId(booking.getId());
        response.setPropertyId(booking.getProperty().getId());
        response.setPropertyTitle(booking.getProperty().getTitle());
        response.setBookingDate(booking.getBookingDate());
        response.setMessage(booking.getMessage());
        response.setStatus(booking.getStatus().name());
        response.setCreatedAt(booking.getCreatedAt());
        return response;
    }
}
