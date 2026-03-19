package com.clayora.service;

import com.clayora.dto.request.ProductRequest;
import com.clayora.dto.request.ProductStatusRequest;
import com.clayora.dto.response.*;
import com.clayora.entity.*;
import com.clayora.exception.ResourceNotFoundException;
import com.clayora.repository.CategoryRepository;
import com.clayora.repository.ProductRepository;
import com.clayora.repository.ProductSpecification;
import com.clayora.repository.ReviewRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.text.Normalizer;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.regex.Pattern;

@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final FileStorageService fileStorageService;
    private final ReviewRepository reviewRepository;

    // ── PUBLIC ENDPOINTS ──────────────────────────────────────────

    public PageResponse<ProductSummaryResponse> getPublicListing(
            Long categoryId, String search, BigDecimal minPrice, BigDecimal maxPrice,
            int page, int size, String sort) {

        Pageable pageable = buildPageable(page, size, sort);
        Specification<Product> spec =
                ProductSpecification.publicListing(categoryId, search, minPrice, maxPrice);
        Page<Product> result = productRepository.findAll(spec, pageable);
        return toPage(result, result.getContent().stream().map(this::toSummary).toList());
    }

    public ProductResponse getPublicBySlug(String slug) {
        Product product = productRepository.findBySlugAndStatus(slug, ProductStatus.PUBLISHED)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found: " + slug));
        return toFullResponse(product);
    }

    public List<ProductSummaryResponse> getFeatured() {
        return productRepository
                .findTop8ByStatusAndIsFeaturedTrueOrderByCreatedAtDesc(ProductStatus.PUBLISHED)
                .stream().map(this::toSummary).toList();
    }

    // ── ADMIN ENDPOINTS ───────────────────────────────────────────

    public PageResponse<ProductSummaryResponse> getAdminListing(
            Long categoryId, String search, ProductStatus status, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Specification<Product> spec =
                ProductSpecification.adminListing(categoryId, search, status);
        Page<Product> result = productRepository.findAll(spec, pageable);
        return toPage(result, result.getContent().stream().map(this::toSummary).toList());
    }

    public ProductResponse getAdminById(Long id) {
        return toFullResponse(findById(id));
    }

    @Transactional
    public ProductResponse create(ProductRequest request,
                                  MultipartFile thumbnail,
                                  List<MultipartFile> images,
                                  MultipartFile digitalFile) {
        Category category = findCategory(request.getCategoryId());
        String slug = generateUniqueSlug(request.getName(), null);

        Product product = Product.builder()
                .name(request.getName())
                .slug(slug)
                .category(category)
                .shortDescription(request.getShortDescription())
                .description(request.getDescription())
                .price(request.getPrice())
                .comparePrice(request.getComparePrice())
                .status(request.getStatus())
                .isFeatured(request.isFeatured())
                .downloadLimit(request.getDownloadLimit())
                .build();

        if (thumbnail != null && !thumbnail.isEmpty()) {
            product.setThumbnailUrl(fileStorageService.storeImage(thumbnail));
        }

        if (digitalFile != null && !digitalFile.isEmpty()) {
            product.setDigitalFileUrl(fileStorageService.storeDigitalFile(digitalFile));
        }

        Product saved = productRepository.save(product);
        attachImages(saved, images);
        return toFullResponse(productRepository.save(saved));
    }

    @Transactional
    public ProductResponse update(Long id, ProductRequest request,
                                  MultipartFile thumbnail,
                                  List<MultipartFile> images,
                                  MultipartFile digitalFile) {
        Product product = findById(id);
        Category category = findCategory(request.getCategoryId());

        product.setName(request.getName());
        product.setSlug(generateUniqueSlug(request.getName(), id));
        product.setCategory(category);
        product.setShortDescription(request.getShortDescription());
        product.setDescription(request.getDescription());
        product.setPrice(request.getPrice());
        product.setComparePrice(request.getComparePrice());
        product.setStatus(request.getStatus());
        product.setFeatured(request.isFeatured());
        product.setDownloadLimit(request.getDownloadLimit());

        if (thumbnail != null && !thumbnail.isEmpty()) {
            if (product.getThumbnailUrl() != null) {
                fileStorageService.delete(product.getThumbnailUrl());
            }
            product.setThumbnailUrl(fileStorageService.storeImage(thumbnail));
        }

        if (digitalFile != null && !digitalFile.isEmpty()) {
            if (product.getDigitalFileUrl() != null) {
                fileStorageService.delete(product.getDigitalFileUrl());
            }
            product.setDigitalFileUrl(fileStorageService.storeDigitalFile(digitalFile));
        }

        if (images != null && !images.isEmpty()) {
            // Clear existing gallery and replace
            product.getImages().forEach(img -> fileStorageService.delete(img.getImageUrl()));
            product.getImages().clear();
            attachImages(product, images);
        }

        return toFullResponse(productRepository.save(product));
    }

    @Transactional
    public ProductResponse updateStatus(Long id, ProductStatusRequest request) {
        Product product = findById(id);
        product.setStatus(request.getStatus());
        return toFullResponse(productRepository.save(product));
    }

    @Transactional
    public void delete(Long id) {
        Product product = findById(id);
        if (product.getThumbnailUrl() != null) fileStorageService.delete(product.getThumbnailUrl());
        if (product.getDigitalFileUrl() != null) fileStorageService.delete(product.getDigitalFileUrl());
        product.getImages().forEach(img -> fileStorageService.delete(img.getImageUrl()));
        productRepository.delete(product);
    }

    // ── HELPERS ───────────────────────────────────────────────────

    private void attachImages(Product product, List<MultipartFile> images) {
        if (images == null) return;
        List<ProductImage> imageEntities = new ArrayList<>();
        for (int i = 0; i < images.size(); i++) {
            MultipartFile f = images.get(i);
            if (f != null && !f.isEmpty()) {
                imageEntities.add(ProductImage.builder()
                        .product(product)
                        .imageUrl(fileStorageService.storeImage(f))
                        .sortOrder(i)
                        .build());
            }
        }
        product.getImages().addAll(imageEntities);
    }

    private Product findById(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
    }

    private Category findCategory(Long id) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + id));
    }

    private ProductResponse toFullResponse(Product p) {
        return ProductResponse.builder()
                .id(p.getId())
                .name(p.getName())
                .slug(p.getSlug())
                .category(CategoryResponse.builder()
                        .id(p.getCategory().getId())
                        .name(p.getCategory().getName())
                        .slug(p.getCategory().getSlug())
                        .build())
                .shortDescription(p.getShortDescription())
                .description(p.getDescription())
                .price(p.getPrice())
                .comparePrice(p.getComparePrice())
                .status(p.getStatus())
                .isFeatured(p.isFeatured())
                .downloadLimit(p.getDownloadLimit())
                .thumbnailUrl(p.getThumbnailUrl())
                .imageUrls(p.getImages().stream().map(ProductImage::getImageUrl).toList())
                .totalSales(p.getTotalSales())
                .avgRating(reviewRepository.findAvgRatingByProductId(p.getId()).orElse(null))
                .reviewCount(reviewRepository.countByProductIdAndApprovedTrue(p.getId()))
                .createdAt(p.getCreatedAt())
                .updatedAt(p.getUpdatedAt())
                .build();
    }

    private ProductSummaryResponse toSummary(Product p) {
        return ProductSummaryResponse.builder()
                .id(p.getId())
                .name(p.getName())
                .slug(p.getSlug())
                .categoryName(p.getCategory().getName())
                .shortDescription(p.getShortDescription())
                .price(p.getPrice())
                .comparePrice(p.getComparePrice())
                .status(p.getStatus())
                .isFeatured(p.isFeatured())
                .thumbnailUrl(p.getThumbnailUrl())
                .totalSales(p.getTotalSales())
                .avgRating(reviewRepository.findAvgRatingByProductId(p.getId()).orElse(null))
                .createdAt(p.getCreatedAt())
                .build();
    }

    private <T> PageResponse<T> toPage(Page<?> page, List<T> content) {
        return PageResponse.<T>builder()
                .content(content)
                .page(page.getNumber())
                .size(page.getSize())
                .totalElements(page.getTotalElements())
                .totalPages(page.getTotalPages())
                .first(page.isFirst())
                .last(page.isLast())
                .build();
    }

    private Pageable buildPageable(int page, int size, String sort) {
        Sort s = switch (sort == null ? "newest" : sort) {
            case "price_asc"  -> Sort.by("price").ascending();
            case "price_desc" -> Sort.by("price").descending();
            case "popular"    -> Sort.by("totalSales").descending();
            default           -> Sort.by("createdAt").descending();
        };
        return PageRequest.of(page, Math.min(size, 48), s);
    }

    private static final Pattern NON_LATIN = Pattern.compile("[^\\w-]");
    private static final Pattern WHITESPACE = Pattern.compile("[\\s_]+");

    private String generateUniqueSlug(String name, Long excludeId) {
        String normalized = Normalizer.normalize(name, Normalizer.Form.NFD);
        String base = NON_LATIN.matcher(
                WHITESPACE.matcher(normalized.toLowerCase(Locale.ENGLISH)).replaceAll("-"))
                .replaceAll("");
        String slug = base;
        int counter = 2;
        while (excludeId == null
                ? productRepository.existsBySlug(slug)
                : productRepository.existsBySlugAndIdNot(slug, excludeId)) {
            slug = base + "-" + counter++;
        }
        return slug;
    }
}
