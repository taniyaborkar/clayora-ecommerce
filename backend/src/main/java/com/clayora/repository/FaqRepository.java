package com.clayora.repository;

import com.clayora.entity.Faq;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface FaqRepository extends JpaRepository<Faq, Long> {
    List<Faq> findByIsPublishedTrueOrderByCategoryAscSortOrderAsc();
    List<Faq> findAllByOrderByCategoryAscSortOrderAsc();
}
