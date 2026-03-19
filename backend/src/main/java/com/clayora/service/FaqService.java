package com.clayora.service;

import com.clayora.dto.request.FaqRequest;
import com.clayora.dto.response.FaqResponse;
import com.clayora.entity.Faq;
import com.clayora.exception.ResourceNotFoundException;
import com.clayora.repository.FaqRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.List;

@Service
@RequiredArgsConstructor
public class FaqService {

    private final FaqRepository faqRepository;

    // ── Public ────────────────────────────────────────────────────────────────

    public List<FaqResponse> getPublished() {
        return faqRepository.findByIsPublishedTrueOrderByCategoryAscSortOrderAsc()
                .stream().map(this::toResponse).toList();
    }

    // ── Admin ─────────────────────────────────────────────────────────────────

    public List<FaqResponse> getAll() {
        return faqRepository.findAllByOrderByCategoryAscSortOrderAsc()
                .stream().map(this::toResponse).toList();
    }

    public FaqResponse getById(Long id) {
        return toResponse(findById(id));
    }

    @Transactional
    public FaqResponse create(FaqRequest request) {
        Faq faq = Faq.builder()
                .question(request.getQuestion().trim())
                .answer(request.getAnswer().trim())
                .category(StringUtils.hasText(request.getCategory())
                        ? request.getCategory().trim() : "General")
                .sortOrder(request.getSortOrder())
                .isPublished(request.isPublished())
                .build();
        return toResponse(faqRepository.save(faq));
    }

    @Transactional
    public FaqResponse update(Long id, FaqRequest request) {
        Faq faq = findById(id);
        faq.setQuestion(request.getQuestion().trim());
        faq.setAnswer(request.getAnswer().trim());
        faq.setCategory(StringUtils.hasText(request.getCategory())
                ? request.getCategory().trim() : "General");
        faq.setSortOrder(request.getSortOrder());
        faq.setPublished(request.isPublished());
        return toResponse(faqRepository.save(faq));
    }

    @Transactional
    public void delete(Long id) {
        faqRepository.delete(findById(id));
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    private Faq findById(Long id) {
        return faqRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("FAQ not found with id: " + id));
    }

    private FaqResponse toResponse(Faq f) {
        return FaqResponse.builder()
                .id(f.getId())
                .question(f.getQuestion())
                .answer(f.getAnswer())
                .category(f.getCategory())
                .sortOrder(f.getSortOrder())
                .published(f.isPublished())
                .createdAt(f.getCreatedAt())
                .build();
    }
}
