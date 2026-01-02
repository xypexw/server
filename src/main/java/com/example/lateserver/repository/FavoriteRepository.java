package com.example.lateserver.repository;

import com.realestate.model.Favorite;
import com.realestate.model.Property;
import com.realestate.model.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface FavoriteRepository extends JpaRepository<Favorite, Long> {
    
    Optional<Favorite> findByUserAndProperty(User user, Property property);
    
    boolean existsByUserAndProperty(User user, Property property);
    
    @Query("SELECT f.property FROM Favorite f WHERE f.user.id = :userId")
    Page<Property> findFavoritePropertiesByUserId(Long userId, Pageable pageable);
    
    void deleteByUserAndProperty(User user, Property property);
    
    void deleteByPropertyId(Long propertyId);
    
    long countByPropertyIdIn(List<Long> propertyIds);
}
