package com.example.lateserver.repository;

import com.example.lateserver.model.Favorite;
import com.example.lateserver.model.Property;
import com.example.lateserver.model.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface FavoriteRepository extends JpaRepository<Favorite, Long> {

    // Tìm 1 bản ghi favorite cụ thể
    Optional<Favorite> findByUserAndProperty(User user, Property property);

    // Kiểm tra đã thích chưa
    boolean existsByUserAndProperty(User user, Property property);

    // Lấy danh sách các Property đã thích (Sửa lại query cho chuẩn)
    @Query("SELECT f.property FROM Favorite f WHERE f.user.id = :userId")
    Page<Property> findFavoritePropertiesByUserId(@Param("userId") Long userId, Pageable pageable);

    // Xóa favorite
    void deleteByUserAndProperty(User user, Property property);

    void deleteByPropertyId(Long propertyId);

    long countByPropertyIdIn(List<Long> propertyIds);
}