package com.clayora.service;

import com.clayora.dto.request.CategoryRequest;
import com.clayora.dto.response.CategoryResponse;
import com.clayora.entity.Category;
import com.clayora.exception.ResourceNotFoundException;
import com.clayora.repository.CategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.text.Normalizer;
import java.util.List;
import java.util.Locale;
import java.util.regex.Pattern;

@Service
@RequiredArgsConstructor
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final FileStorageService fileStorageService;

    public List<CategoryResponse> getAllActive() {
        return categoryRepository.findAllByIsActiveTrueOrderBySortOrderAsc()
                .stream()
                .map(c -> toResponse(c, 0))
                .toList();
    }

    public List<CategoryResponse> getAllAdmin() {
        return categoryRepository.findAll().stream()
                .map(c -> toResponse(c, c.getProducts().size()))
                .toList();
    }

    public CategoryResponse getAdminById(Long id) {
        Category category = findById(id);
        return toResponse(category, category.getProducts().size());
    }

    @Transactional
    public CategoryResponse create(CategoryRequest request, MultipartFile image) {
        String slug = generateUniqueSlug(request.getName(), null);

        Category category = Category.builder()
                .name(request.getName())
                .slug(slug)
                .description(request.getDescription())
                .isActive(request.isActive())
                .sortOrder(request.getSortOrder())
                .build();

        if (image != null && !image.isEmpty()) {
            category.setImageUrl(fileStorageService.storeImage(image));
        }

        return toResponse(categoryRepository.save(category), 0);
    }

    @Transactional
    public CategoryResponse update(Long id, CategoryRequest request, MultipartFile image) {
        Category category = findById(id);

        category.setName(request.getName());
        category.setSlug(generateUniqueSlug(request.getName(), id));
        category.setDescription(request.getDescription());
        category.setActive(request.isActive());
        category.setSortOrder(request.getSortOrder());

        if (image != null && !image.isEmpty()) {
            if (category.getImageUrl() != null) {
                fileStorageService.delete(category.getImageUrl());
            }
            category.setImageUrl(fileStorageService.storeImage(image));
        }

        return toResponse(categoryRepository.save(category), category.getProducts().size());
    }

    @Transactional
    public void delete(Long id) {
        Category category = findById(id);
        if (category.getImageUrl() != null) {
            fileStorageService.delete(category.getImageUrl());
        }
        categoryRepository.delete(category);
    }

    private Category findById(Long id) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + id));
    }

    private CategoryResponse toResponse(Category c, long productCount) {
        return CategoryResponse.builder()
                .id(c.getId())
                .name(c.getName())
                .slug(c.getSlug())
                .description(c.getDescription())
                .imageUrl(c.getImageUrl())
                .isActive(c.isActive())
                .sortOrder(c.getSortOrder())
                .productCount(productCount)
                .build();
    }

    private String generateUniqueSlug(String name, Long excludeId) {
        String base = toSlug(name);
        String slug = base;
        int counter = 2;

        while (excludeId == null
                ? categoryRepository.existsBySlug(slug)
                : categoryRepository.existsBySlugAndIdNot(slug, excludeId)) {
            slug = base + "-" + counter++;
        }
        return slug;
    }

    private static final Pattern NON_LATIN = Pattern.compile("[^\\w-]");
    private static final Pattern WHITESPACE = Pattern.compile("[\\s_]+");

    private String toSlug(String input) {
        String normalized = Normalizer.normalize(input, Normalizer.Form.NFD);
        return NON_LATIN.matcher(WHITESPACE.matcher(normalized.toLowerCase(Locale.ENGLISH))
                .replaceAll("-"))
                .replaceAll("");
    }
}
