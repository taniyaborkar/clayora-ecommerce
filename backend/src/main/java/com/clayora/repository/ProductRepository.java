package com.clayora.repository;

import com.clayora.entity.Product;
import com.clayora.entity.ProductStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProductRepository
        extends JpaRepository<Product, Long>, JpaSpecificationExecutor<Product> {

    Optional<Product> findBySlugAndStatus(String slug, ProductStatus status);
    Optional<Product> findBySlug(String slug);

    boolean existsBySlug(String slug);
    boolean existsBySlugAndIdNot(String slug, Long id);

    List<Product> findTop8ByStatusAndIsFeaturedTrueOrderByCreatedAtDesc(ProductStatus status);

    Page<Product> findAllByStatus(ProductStatus status, Pageable pageable);

    @Modifying
    @Query("UPDATE Product p SET p.totalSales = p.totalSales + :qty WHERE p.id = :id")
    void incrementTotalSales(Long id, int qty);
}
