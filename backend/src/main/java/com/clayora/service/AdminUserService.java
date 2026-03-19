package com.clayora.service;

import com.clayora.dto.request.SetRoleRequest;
import com.clayora.dto.response.PageResponse;
import com.clayora.dto.response.UserSummaryResponse;
import com.clayora.entity.Role;
import com.clayora.entity.User;
import com.clayora.exception.ResourceNotFoundException;
import com.clayora.repository.UserRepository;
import jakarta.persistence.criteria.Predicate;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AdminUserService {

    private final UserRepository userRepository;

    public PageResponse<UserSummaryResponse> getAll(
            String search, Role role, Boolean blocked, int page, int size) {

        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());

        Specification<User> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (StringUtils.hasText(search)) {
                String pattern = "%" + search.trim().toLowerCase() + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("fullName")), pattern),
                        cb.like(cb.lower(root.get("email")), pattern)
                ));
            }
            if (role != null) {
                predicates.add(cb.equal(root.get("role"), role));
            }
            if (blocked != null) {
                predicates.add(cb.equal(root.get("isBlocked"), blocked));
            }

            return predicates.isEmpty() ? null : cb.and(predicates.toArray(new Predicate[0]));
        };

        Page<User> usersPage = userRepository.findAll(spec, pageable);

        return PageResponse.<UserSummaryResponse>builder()
                .content(usersPage.getContent().stream().map(this::toSummary).toList())
                .page(usersPage.getNumber())
                .size(usersPage.getSize())
                .totalElements(usersPage.getTotalElements())
                .totalPages(usersPage.getTotalPages())
                .first(usersPage.isFirst())
                .last(usersPage.isLast())
                .build();
    }

    public UserSummaryResponse getById(Long id) {
        return toSummary(findById(id));
    }

    @Transactional
    public UserSummaryResponse setBlocked(Long id, boolean blocked) {
        User user = findById(id);
        user.setBlocked(blocked);
        return toSummary(userRepository.save(user));
    }

    @Transactional
    public UserSummaryResponse setRole(Long id, SetRoleRequest request) {
        User user = findById(id);
        user.setRole(request.getRole());
        return toSummary(userRepository.save(user));
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    private User findById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));
    }

    private UserSummaryResponse toSummary(User u) {
        return UserSummaryResponse.builder()
                .id(u.getId())
                .fullName(u.getFullName())
                .email(u.getEmail())
                .role(u.getRole())
                .blocked(u.isBlocked())
                .profilePic(u.getProfilePic())
                .createdAt(u.getCreatedAt())
                .build();
    }
}
