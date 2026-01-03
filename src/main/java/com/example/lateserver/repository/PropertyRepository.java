package com.example.lateserver.repository;

import com.example.lateserver.model.Property;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;

@Repository
public interface PropertyRepository extends JpaRepository<Property, Long>, JpaSpecificationExecutor<Property> {
    
    @Query("SELECT p FROM Property p WHERE " +
           "(:type IS NULL OR p.type = :type) AND " +
           "(:city IS NULL OR p.city = :city) AND " +
           "(:minPrice IS NULL OR p.price >= :minPrice) AND " +
           "(:maxPrice IS NULL OR p.price <= :maxPrice) AND " +
           "(:minArea IS NULL OR p.area >= :minArea) AND " +
           "(:maxArea IS NULL OR p.area <= :maxArea) AND " +
           "p.status = 'AVAILABLE'")
    Page<Property> findByFilters(
        @Param("type") Property.PropertyType type,
        @Param("city") String city,
        @Param("minPrice") BigDecimal minPrice,
        @Param("maxPrice") BigDecimal maxPrice,
        @Param("minArea") Double minArea,
        @Param("maxArea") Double maxArea,
        Pageable pageable
    );
    
    Page<Property> findByStatus(Property.PropertyStatus status, Pageable pageable);
    
    // Owner queries
    List<Property> findByAgentId(Long agentId);
    Page<Property> findByAgentId(Long agentId, Pageable pageable);
    Page<Property> findByAgentIdAndStatus(Long agentId, Property.PropertyStatus status, Pageable pageable);
    long countByAgentId(Long agentId);
    long countByAgentIdAndStatus(Long agentId, Property.PropertyStatus status);
    long countByStatus(Property.PropertyStatus status);
}
